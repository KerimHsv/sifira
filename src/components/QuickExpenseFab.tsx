"use client";

import React, { useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import { Transaction } from "@/lib/types";
import { calculateRoundUp, formatAZN } from "@/lib/finance";

interface QuickExpenseFabProps {
  roundUpStep: number;
  hasDebts?: boolean;
  onAddTransaction: (tx: Omit<Transaction, "id">) => void;
}

const BAKU_PRESETS = [
  { label: "🚇 Metro", merchant: "BakıKart / Metro", category: "Nəqliyyat", amount: 0.5 },
  { label: "☕ Kofe", merchant: "Kofe", category: "Kafe", amount: 5.5 },
  { label: "🚕 Bolt", merchant: "Bolt Taksi", category: "Nəqliyyat", amount: 5.0 },
  { label: "🥖 Çörək", merchant: "Market / Çörək", category: "Market", amount: 2.5 },
  { label: "🌯 Wolt", merchant: "Wolt Çatdırılma", category: "Yemək", amount: 14.0 },
  { label: "💸 m10 / P2P", merchant: "m10 / Kartdan-karta", category: "Digər", amount: 10.0 },
];

const CATEGORIES = ["Market", "Kafe", "Yemək", "Nəqliyyat", "Yanacaq", "Alış-veriş", "Sağlamlıq", "Digər"];

export default function QuickExpenseFab({
  roundUpStep,
  hasDebts = true,
  onAddTransaction,
}: QuickExpenseFabProps) {
  const [open, setOpen] = useState(false);
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Market");
  const [toast, setToast] = useState<string | null>(null);

  const addQuick = (m: string, c: string, a: number) => {
    const ru = calculateRoundUp(a, roundUpStep);
    onAddTransaction({
      date: new Date().toISOString().slice(0, 10),
      merchant: m,
      category: c,
      amount: Number(a.toFixed(2)),
    });
    setToast(
      ru > 0
        ? `"${m}" (${formatAZN(a)}) yazıldı · +${formatAZN(ru)} ${
            hasDebts ? "borc fonduna!" : "yığım fonduna!"
          }`
        : `"${m}" (${formatAZN(a)}) yazıldı!`
    );
    setTimeout(() => setToast(null), 3200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount.replace(",", "."));
    if (!Number.isFinite(val) || val <= 0) return;
    addQuick(merchant.trim() || category, category, val);
    setMerchant("");
    setAmount("");
    setOpen(false);
  };

  const previewRu = amount
    ? calculateRoundUp(parseFloat(amount.replace(",", ".")) || 0, roundUpStep)
    : 0;

  return (
    <>
      {toast && (
        <div className="fixed bottom-[calc(8.5rem+env(safe-area-inset-bottom))] left-3 right-3 z-50 flex items-center justify-center gap-2 rounded-full border border-[#0f5132]/30 bg-[#0f5132] px-4 py-2 text-xs font-semibold text-white shadow-lg sm:right-auto md:bottom-20 md:left-6">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-200" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Floating Quick +Xərc Trigger (Bottom-Left) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="4 saniyəyə xərc yaz"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 z-40 inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_10px_28px_rgba(17,19,21,0.22)] transition hover:bg-[#0f5132] md:bottom-6 md:left-6"
      >
        <Plus className="h-4 w-4" />
        Xərc yaz
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Sürətli Xərc Yaz"
        >
          <div className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-[26px] border border-[#dcd9cf] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[#111315] shadow-2xl sm:pb-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">4 Saniyəyə Xərc Yaz</h3>
                <p className="text-[11px] text-[#78716c]">
                  1 toxunuşla hazır Bakı xərci seç və ya məbləği yaz
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Bağla"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e4dd] bg-[#f7f6f2] text-[#57534e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 1-Tap Baku Presets */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {BAKU_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    addQuick(p.merchant, p.category, p.amount);
                    setOpen(false);
                  }}
                  className="flex flex-col items-center rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-2 py-2.5 text-center transition hover:border-[#0f5132]/40 hover:bg-[#eef6f1]"
                >
                  <span className="text-xs font-semibold text-[#111315]">
                    {p.label}
                  </span>
                  <span className="mt-0.5 text-[11px] font-bold text-[#0f5132]">
                    {p.amount.toFixed(2)} ₼
                  </span>
                </button>
              ))}
            </div>

            {/* Custom Fast Entry */}
            <form
              onSubmit={handleSubmit}
              className="mt-4 space-y-3 border-t border-[#e6e4dd] pt-4"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Məbləğ (məs: 8.40)"
                  className="w-1/2 rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3 py-2.5 text-sm font-bold text-[#111315] outline-none focus:border-[#0f5132]"
                />
                <input
                  type="text"
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  placeholder="Harada? (məs: Bravo)"
                  className="w-1/2 rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3 py-2.5 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      category === c
                        ? "bg-[#0f5132] text-white"
                        : "bg-[#f2f0ea] text-[#57534e] hover:text-[#111315]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {previewRu > 0 && (
                <div className="rounded-xl bg-[#eef6f1] px-3 py-2 text-xs font-semibold text-[#0f5132]">
                  ✨ +{formatAZN(previewRu)} avtomatik xırda yığım fonduna düşəcək
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#0f5132] py-2.5 text-xs font-bold text-white transition hover:bg-[#0b3d26]"
              >
                Xərci əlavə et
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
