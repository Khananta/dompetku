"use client";

// Helper sinkronisasi data DompetKu antara Supabase Cloud dan localStorage fallback

const isMissingTableError = (error) => {
  if (!error) return false;
  const msg = String(error.message || "").toLowerCase();
  const code = String(error.code || "");
  return code === "42P01" || code === "PGRST205" || msg.includes("does not exist") || msg.includes("schema cache");
};

export async function syncPreferencesToCloud(supabase, userId, prefs) {
  if (!supabase || !userId) return false;
  try {
    const { error } = await supabase.from("user_preferences").upsert(
      {
        user_id: userId,
        monthly_budget_limit: String(prefs.monthlyBudgetLimit ?? ""),
        category_budgets: prefs.categoryBudgets || {},
        custom_categories: prefs.customCategories || [],
        default_category: prefs.defaultCategory || "Makanan",
        default_payment_method: prefs.defaultPaymentMethod || "cash",
        is_private_mode: Boolean(prefs.isPrivateMode),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
    if (error) {
      if (!isMissingTableError(error)) console.warn("Sync preferences warning:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    return false;
  }
}

export async function syncGoalToCloud(supabase, userId, goal) {
  if (!supabase || !userId || !goal?.id) return false;
  try {
    const { error } = await supabase.from("saving_goals").upsert(
      {
        id: String(goal.id),
        user_id: userId,
        goal_name: goal.goal_name,
        target_amount: Number(goal.target_amount) || 0,
        current_amount: Number(goal.current_amount) || 0,
        target_date: goal.target_date || "",
        deposits: goal.deposits || [],
        created_at: goal.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function deleteGoalFromCloud(supabase, userId, goalId) {
  if (!supabase || !userId || !goalId) return false;
  try {
    const { error } = await supabase
      .from("saving_goals")
      .delete()
      .eq("id", String(goalId))
      .eq("user_id", userId);
    return !error;
  } catch {
    return false;
  }
}

export async function syncBillingToCloud(supabase, userId, bill) {
  if (!supabase || !userId || !bill?.id) return false;
  try {
    const { error } = await supabase.from("billings").upsert(
      {
        id: String(bill.id),
        user_id: userId,
        bill_name: bill.bill_name || bill.title || "Tagihan",
        billing_type: bill.billing_type || "tagihan",
        person_name: bill.person_name || "",
        amount: Number(bill.amount) || 0,
        due_date: bill.due_date || "",
        category: bill.category || "Tagihan",
        status: bill.status || "belum_bayar",
        transaction_id: bill.transaction_id ? String(bill.transaction_id) : null,
        is_recurring: Boolean(bill.is_recurring),
        recurring_cycle: bill.recurring_cycle || "bulanan",
        created_at: bill.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function deleteBillingFromCloud(supabase, userId, billId) {
  if (!supabase || !userId || !billId) return false;
  try {
    const { error } = await supabase
      .from("billings")
      .delete()
      .eq("id", String(billId))
      .eq("user_id", userId);
    return !error;
  } catch {
    return false;
  }
}

export async function syncRecurringToCloud(supabase, userId, item) {
  if (!supabase || !userId || !item?.id) return false;
  try {
    const { error } = await supabase.from("recurring_transactions").upsert(
      {
        id: String(item.id),
        user_id: userId,
        type: item.type,
        amount: Number(item.amount) || 0,
        category: item.category,
        payment_method: item.payment_method || "cash",
        note: item.note || "",
        frequency: item.frequency || "bulanan",
        next_run_date: item.next_run_date,
        is_active: item.is_active !== false,
        created_at: item.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function deleteRecurringFromCloud(supabase, userId, itemId) {
  if (!supabase || !userId || !itemId) return false;
  try {
    const { error } = await supabase
      .from("recurring_transactions")
      .delete()
      .eq("id", String(itemId))
      .eq("user_id", userId);
    return !error;
  } catch {
    return false;
  }
}

export async function clearAllCloudUserData(supabase, userId) {
  if (!supabase || !userId) return;
  await Promise.allSettled([
    supabase.from("saving_goals").delete().eq("user_id", userId),
    supabase.from("billings").delete().eq("user_id", userId),
    supabase.from("recurring_transactions").delete().eq("user_id", userId),
    supabase.from("user_preferences").delete().eq("user_id", userId),
  ]);
}

export async function loadCloudAndMigrate(supabase, userId, localFallback) {
  const status = { connected: false };
  const result = {
    preferences: null,
    goals: null,
    billings: null,
    recurring: null,
  };

  if (!supabase || !userId) return { status, result };

  const [prefRes, goalRes, billRes, recRes] = await Promise.allSettled([
    supabase.from("user_preferences").select("*").eq("user_id", userId).maybeSingle(),
    supabase.from("saving_goals").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("billings").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("recurring_transactions").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);

  let availableTables = 0;

  if (prefRes.status === "fulfilled" && !prefRes.value.error) {
    availableTables++;
    if (prefRes.value.data) {
      const d = prefRes.value.data;
      result.preferences = {
        monthlyBudgetLimit: d.monthly_budget_limit ?? "",
        categoryBudgets: d.category_budgets || {},
        customCategories: Array.isArray(d.custom_categories) ? d.custom_categories : [],
        defaultCategory: d.default_category || "Makanan",
        defaultPaymentMethod: d.default_payment_method || "cash",
        isPrivateMode: Boolean(d.is_private_mode),
      };
    } else if (localFallback?.preferences) {
      await syncPreferencesToCloud(supabase, userId, localFallback.preferences);
    }
  }

  if (goalRes.status === "fulfilled" && !goalRes.value.error) {
    availableTables++;
    const cloudGoals = goalRes.value.data || [];
    if (cloudGoals.length > 0) {
      result.goals = cloudGoals;
    } else if (localFallback?.goals?.length > 0) {
      await Promise.all(localFallback.goals.map((g) => syncGoalToCloud(supabase, userId, g)));
    }
  }

  if (billRes.status === "fulfilled" && !billRes.value.error) {
    availableTables++;
    const cloudBills = billRes.value.data || [];
    if (cloudBills.length > 0) {
      result.billings = cloudBills;
    } else if (localFallback?.billings?.length > 0) {
      await Promise.all(localFallback.billings.map((b) => syncBillingToCloud(supabase, userId, b)));
    }
  }

  if (recRes.status === "fulfilled" && !recRes.value.error) {
    availableTables++;
    const cloudRec = recRes.value.data || [];
    if (cloudRec.length > 0) {
      result.recurring = cloudRec;
    } else if (localFallback?.recurring?.length > 0) {
      await Promise.all(localFallback.recurring.map((r) => syncRecurringToCloud(supabase, userId, r)));
    }
  }

  status.connected = availableTables === 4;
  return { status, result };
}
