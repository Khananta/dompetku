-- ============================================================
-- DompetKu Cloud Sync Schema (Supabase PostgreSQL)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Preferensi Pengguna, Kategori Kustom & Anggaran per Kategori
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  monthly_budget_limit TEXT DEFAULT '',
  category_budgets JSONB DEFAULT '{}'::jsonb,
  custom_categories JSONB DEFAULT '[]'::jsonb,
  default_category TEXT DEFAULT 'Makanan',
  default_payment_method TEXT DEFAULT 'cash',
  is_private_mode BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own preferences" ON public.user_preferences;
CREATE POLICY "Users can manage own preferences"
  ON public.user_preferences
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. Target Tabungan (Saving Goals)
CREATE TABLE IF NOT EXISTS public.saving_goals (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_name TEXT NOT NULL,
  target_amount NUMERIC NOT NULL DEFAULT 0,
  current_amount NUMERIC NOT NULL DEFAULT 0,
  target_date TEXT DEFAULT '',
  deposits JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.saving_goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own saving goals" ON public.saving_goals;
CREATE POLICY "Users can manage own saving goals"
  ON public.saving_goals
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Pengingat Tagihan (Billings)
CREATE TABLE IF NOT EXISTS public.billings (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bill_name TEXT NOT NULL,
  billing_type TEXT DEFAULT 'tagihan',
  person_name TEXT DEFAULT '',
  amount NUMERIC NOT NULL DEFAULT 0,
  due_date TEXT NOT NULL,
  category TEXT DEFAULT 'Tagihan',
  status TEXT DEFAULT 'belum_bayar',
  transaction_id TEXT,
  is_recurring BOOLEAN DEFAULT false,
  recurring_cycle TEXT DEFAULT 'bulanan',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.billings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own billings" ON public.billings;
CREATE POLICY "Users can manage own billings"
  ON public.billings
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. Transaksi Berulang (Auto-Recurring Transactions)
CREATE TABLE IF NOT EXISTS public.recurring_transactions (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('pemasukan', 'pengeluaran')),
  amount NUMERIC NOT NULL DEFAULT 0,
  category TEXT NOT NULL,
  payment_method TEXT DEFAULT 'cash',
  note TEXT DEFAULT '',
  frequency TEXT NOT NULL DEFAULT 'bulanan' CHECK (frequency IN ('mingguan', 'bulanan')),
  next_run_date TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own recurring transactions" ON public.recurring_transactions;
CREATE POLICY "Users can manage own recurring transactions"
  ON public.recurring_transactions
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
