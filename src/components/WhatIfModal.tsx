"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { Debt, PayoffStrategy, Subscription, Transaction } from "@/lib/types";
import { comparePayoffPlans, formatAZN } from "@/lib/finance";
import {
  calculateDebtFreeDate,
  calculateSafeToSpend,
} from "@/lib/insights";

interface WhatIfModalProps {
  open: boolean;
  onClose: () => void;
  debts: Debt[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  monthlyIncome: number;
  extraMonthly: number;
  roundUpTotal: number;
  redirectedSubsMonthly: number;
  strategy: PayoffStrategy;
}

const PRESETS = [
  { label: "iPhone (12 ay · 0%)", name: "Yeni Telefon (Taksit)", amount: 2800, months: 12, apr: 0 },
  { label: "Nağd kredit (5 000 ₼)", name: "Nağd İstehlak Krediti", amount: 5000, months: 24, apr: 18 },
  { label: "Mebel / Təmir (3 500 ₼)", name: "Ev / Mebel Taksiti", amount: 3500, months: 18, apr: 12 },
];

function calcMonthlyPayment(principal: number, months: number, apr: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (apr <= 0) return Number((principal / months).toFixed(2));
  const r = apr / 100 / 12;
  const pmt = (principal * r) / (1 - Math.pow(1 + r, -months));
  return Number(pmt.toFixed(2));
}

export default function WhatIfModal({
  open,
  onClose,
  debts,
  subscriptions,
  transactions,
  monthlyIncome,
  extraMonthly,
  roundUpTotal,
  redirectedSubsMonthly,
  strategy,
}: WhatIfModalProps) {
  const [name, setName] = useState("Yeni Telefon (Taksit)");
  const [amount, setAmount] = useState("2800");
  const [months, setMonths] = useState("12");
  const [apr, setApr] = useState("0");

  const simulation = useMemo(() => {
    const p = Math.max(0, parseFloat(amount) || 0);
    const m = Math.max(1, Math.min(120, parseInt(months, 10) || 12));
    const r = Math.max(0, Math.min(60, parseFloat(apr) || 0));

    const monthlyPmt = calcMonthlyPayment(p, m, r);
    const totalInterestNew = Math.max(0, Number((monthlyPmt * m - p).toFixed(2)));
    const totalExtra = extraMonthly + roundUpTotal + redirectedSubsMonthly;

    const currentPlan = comparePayoffPlans(debts, totalExtra, strategy);
    const currentDate = calculateDebtFreeDate(currentPlan.accelerated.months);
    const currentSafe = calculateSafeToSpend({
      monthlyIncome,
      debts,
      subscriptions,
      transactions,
      extraMonthly,
    });

    const hypotheticalDebt: Debt = {
      id: "whatif-hypothetical",
      name: name.trim() || "Yeni alış",
      bank: "Yeni plan",
      type: r === 0 ? "taksit" : "istehlak",
      balance: p,
      apr: r,
      minPayment: monthlyPmt,
      dueDay: 15,
    };

    const nextDebts = p > 0 ? [...debts, hypotheticalDebt] : debts;
    const nextPlan = comparePayoffPlans(nextDebts, totalExtra, strategy);
    const nextDate = calculateDebtFreeDate(nextPlan.accelerated.months);
    const nextSafe = calculateSafeToSpend({
      monthlyIncome,
      debts: nextDebts,
      subscriptions,
      transactions,
      extraMonthly,
    });

    const extraMonths = Math.max(
      0,
      nextPlan.accelerated.months - currentPlan.accelerated.months
    );
    const dailyDrop = Number(
      (currentSafe.dailyAmount - nextSafe.dailyAmount).toFixed(2)
    );

    let verdict: "safe" | "caution" | "risky" = "safe";
    let verdictTitle = "RAHATDIR — Büdcən bunu qaldırır";
    let verdictNote =
      "Bu alışdan sonra da gündəlik sərbəst pulun müsbət qalır və borc planın ciddi uzanmır.";

    if (nextSafe.dailyAmount <= 5 || extraMonths >= 8) {
      verdict = "risky";
      verdictTitle = "RİSKLİDİR — İndi almaq məsləhət deyil";
      verdictNote =
        nextSafe.dailyAmount <= 5
          ? "Bu ödəniş gündəlik rahat xərcini kritik həddə salır. Əvvəl mövcud 1 borcu bağlayıb sonra almaq daha təhlükəsizdir."
          : `Borcsuz olacağın gün ${extraMonths} ay uzanır. Məbləği azaltmaq və ya bir neçə ay gözləmək daha sərfəlidir.`;
    } else if (nextSafe.dailyAmount < 18 || extraMonths >= 3) {
      verdict = "caution";
      verdictTitle = "DİQQƏTLİ OL — Büdcən bir az sıxılacaq";
      verdictNote = `Gündəlik limitin ${formatAZN(dailyDrop)} azalacaq və borcsuz günün ${extraMonths} ay uzanacaq.`;
    }

    return {
      monthlyPmt,
      totalInterestNew,
      currentDate,
      nextDate,
      extraMonths,
      currentSafe,
      nextSafe,
      dailyDrop,
      verdict,
      verdictTitle,
      verdictNote,
    };
  }, [
    name,
    amount,
    months,
    apr,
    debts,
    subscriptions,
    transactions,
    monthlyIncome,
    extraMonthly,
    roundUpTotal,
    redirectedSubsMonthly,
    strategy,
  ]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Alsam Nə Olar Yoxlayıcısı"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-[#dcd9cf] bg-white p-5 shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Bağla"
          className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e6e4dd] bg-[#f2f0ea] text-[#57534e] transition hover:bg-[#eceae3] hover:text-[#111315]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="pr-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/25 bg-[#eef6f1] px-3 py-1 text-[11px] font-semibold text-[#0f5132]">
            <Sparkles className="h-3.5 w-3.5" />
            Pro Simulyator · Almadan əvvəl yoxla
          </div>
          <h2 className="mt-2.5 text-xl font-bold text-[#111315] sm:text-2xl">
            &ldquo;Alsam Nə Olar?&rdquo; — Yeni Kredit / Taksit Yoxlayıcısı
          </h2>
          <p className="mt-1 text-xs text-[#57534e]">
            Yeni taksit və ya kredit götürməzdən əvvəl onun gündəlik büdcənə və
            borcsuz olacağın günə real təsirini gör.
          </p>
        </div>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setName(p.name);
                setAmount(String(p.amount));
                setMonths(String(p.months));
                setApr(String(p.apr));
              }}
              className="rounded-full border border-[#e6e4dd] bg-[#f2f0ea] px-3 py-1 text-[11px] font-medium text-[#44403c] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Form Inputs */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="mb-1 block text-[11px] text-[#57534e]">
              Nə alırsan?
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#57534e]">
              Məbləğ (₼)
            </label>
            <input
              type="number"
              min={50}
              step={50}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#57534e]">
              Müddət (ay)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#57534e]">
              İllik faiz (%)
            </label>
            <input
              type="number"
              min={0}
              max={50}
              step={0.5}
              value={apr}
              onChange={(e) => setApr(e.target.value)}
              className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
            />
          </div>
        </div>

        {/* Verdict Banner */}
        <div
          className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 ${
            simulation.verdict === "safe"
              ? "border-[#0f5132]/30 bg-[#eef6f1] text-[#14532d]"
              : simulation.verdict === "caution"
              ? "border-[#d97706]/30 bg-[#fef9e7] text-[#92400e]"
              : "border-rose-500/40 bg-[#fff1f2] text-[#9f1239]"
          }`}
        >
          {simulation.verdict === "safe" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0f5132]" />
          ) : simulation.verdict === "caution" ? (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309]" />
          ) : (
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#be123c]" />
          )}
          <div>
            <p className="text-sm font-bold">{simulation.verdictTitle}</p>
            <p className="mt-0.5 text-xs opacity-90">{simulation.verdictNote}</p>
          </div>
        </div>

        {/* Impact Metrics Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e6e4dd] bg-white p-4">
            <span className="text-[11px] text-[#57534e]">Aylıq əlavə ödəniş</span>
            <p className="mt-1 text-xl font-extrabold text-[#111315]">
              +{formatAZN(simulation.monthlyPmt)}
              <span className="text-xs font-normal text-[#57534e]"> / ay</span>
            </p>
            <p className="mt-1 text-[11px] text-[#78716c]">
              Ümumi faiz yükü: +{formatAZN(simulation.totalInterestNew)}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e4dd] bg-white p-4">
            <span className="text-[11px] text-[#57534e]">
              Gündəlik Rahat Xərcin
            </span>
            <p className="mt-1 text-xl font-extrabold text-[#111315]">
              {formatAZN(simulation.nextSafe.dailyAmount)}
              <span className="text-xs font-normal text-[#57534e]"> / gün</span>
            </p>
            <p className="mt-1 text-[11px] text-[#b45309]">
              Əvvəl: {formatAZN(simulation.currentSafe.dailyAmount)} (-
              {formatAZN(Math.max(0, simulation.dailyDrop))})
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e4dd] bg-white p-4">
            <span className="inline-flex items-center gap-1 text-[11px] text-[#57534e]">
              <CalendarClock className="h-3.5 w-3.5 text-[#0f5132]" />
              Yeni Borcsuz Gün
            </span>
            <p className="mt-1 text-base font-extrabold text-[#111315]">
              {simulation.nextDate.formattedDate}
            </p>
            <p className="mt-1 text-[11px] text-[#be123c]">
              {simulation.extraMonths > 0
                ? `+${simulation.extraMonths} ay uzanır`
                : "Tarix dəyişmir"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
