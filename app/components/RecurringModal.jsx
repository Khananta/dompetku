"use client";

import React, { useState, useEffect } from "react";
import { Icons } from "./Icons";
import { formatRupiah, PAYMENT_METHODS, getPaymentMethodInfo } from "./utils";

export default function RecurringModal({
  isOpen,
  onClose,
  recurringTransactions = [],
  allCategories = [],
  isPrivateMode = false,
  onSave,
  onToggle,
  onDelete,
}) {
  const [type, setType] = useState("pengeluaran");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Tagihan");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [frequency, setFrequency] = useState("bulanan");
  const [nextRunDate, setNextRunDate] = useState(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().split("T")[0];
  });
  const [note, setNote] = useState("");

  useEffect(() => {
    if (isOpen) {
      const orig = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = orig;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredCats = allCategories.filter((c) => c.type === type);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanAmt = Number(String(amount).replace(/\D/g, "")) || 0;
    if (cleanAmt <= 0 || !nextRunDate) return;

    onSave({
      type,
      amount: cleanAmt,
      category: category || filteredCats[0]?.name || "Lainnya",
      payment_method: paymentMethod,
      frequency,
      next_run_date: nextRunDate,
      note: note.trim(),
      is_active: true,
    });

    setAmount("");
    setNote("");
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-4 overscroll-contain touch-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 max-w-lg w-full p-5 sm:p-6 space-y-4 max-h-[88dvh] overflow-y-auto isolate overscroll-contain"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Transaksi Berulang</h3>
            <p className="text-xs text-slate-400">
              Otomatis mencatat gaji, langganan, atau cicilan sesuai jadwal
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Form Tambah Jadwal Baru */}
        <form onSubmit={handleSubmit} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
          <div className="grid grid-cols-2 p-1 bg-white rounded-full border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setType("pengeluaran");
                const first = allCategories.find((c) => c.type === "pengeluaran");
                if (first) setCategory(first.name);
              }}
              className={`py-1.5 rounded-full transition cursor-pointer ${
                type === "pengeluaran"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => {
                setType("pemasukan");
                const first = allCategories.find((c) => c.type === "pemasukan");
                if (first) setCategory(first.name);
              }}
              className={`py-1.5 rounded-full transition cursor-pointer ${
                type === "pemasukan"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Pemasukan
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nominal (Rp)</label>
              <input
                type="text"
                required
                placeholder="Contoh: 500.000"
                value={amount}
                onChange={(e) => {
                  const clean = e.target.value.replace(/\D/g, "");
                  setAmount(clean ? new Intl.NumberFormat("id-ID").format(clean) : "");
                }}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-semibold focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:border-emerald-500"
              >
                {filteredCats.map((c, idx) => (
                  <option key={idx} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Frekuensi</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:border-emerald-500"
              >
                <option value="bulanan">Setiap Bulan</option>
                <option value="mingguan">Setiap Minggu</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Mulai / Jadwal Berikutnya</label>
              <input
                type="date"
                required
                value={nextRunDate}
                onChange={(e) => setNextRunDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Metode</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:border-emerald-500"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm.id} value={pm.id}>
                    {pm.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Catatan (Opsional)</label>
              <input
                type="text"
                placeholder="Misal: Gaji, Kosan, Netflix"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 active:scale-95 text-white rounded-full text-xs font-semibold transition shadow-xs cursor-pointer"
          >
            + Tambah Jadwal Berulang
          </button>
        </form>

        {/* Daftar Jadwal Aktif */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-slate-700">
            Daftar Jadwal ({recurringTransactions.length})
          </h4>
          {recurringTransactions.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded-2xl border border-slate-100">
              Belum ada transaksi berulang yang dijadwalkan.
            </p>
          ) : (
            <div className="space-y-2">
              {recurringTransactions.map((item) => {
                const isExp = item.type === "pengeluaran";
                const isActive = item.is_active !== false;
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition ${
                      isActive ? "bg-white border-slate-200" : "bg-slate-50 border-slate-200/60 opacity-65"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {item.note || item.category}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium capitalize">
                          {item.frequency}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {item.category} • {getPaymentMethodInfo(item.payment_method).short} • Berikutnya:{" "}
                        <span className="font-semibold text-slate-600">{item.next_run_date}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-bold ${isExp ? "text-rose-600" : "text-emerald-600"}`}
                      >
                        {isExp ? "-" : "+"}
                        {formatRupiah(item.amount, isPrivateMode)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggle(item.id)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer ${
                          isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {isActive ? "Aktif" : "Jeda"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="w-7 h-7 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center text-xs cursor-pointer"
                        title="Hapus jadwal"
                      >
                        <Icons.Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
