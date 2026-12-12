"use client";

import React, { useState } from "react";
import { Banknote, CheckCircle2, X } from "lucide-react";
import { Debt, Subscription } from "@/lib/types";
import { formatAZN, getSubscriptionMonthlyAZN } from "@/lib/finance";

interface PaydayModalProps {
  open: boolean;
  onClose: () => void;
  monthlyIncome: number;
  debts: Debt[];
  subscriptions: Subscription[];
  onApplyPayday: (newIncome: number, extraDebtBudget: number, goalDeposit: number) => void;
}

export default function PaydayModal({
  open,
  onClose,
  monthlyIncome,
  debts,
  subscriptions,
  onApplyPayday,
}: PaydayModalProps) {
  const [salary, setSalary] = useState(monthlyIncome);
  const [goalPct, setGoalPct] = useState(10);
  const [extraDebtPct, setExtraDebtPct] = useState(5);

  if (!open) return null;

  const mandatoryDebts = debts.reduce((s, d) => s + d.minPayment, 0);
  const activeSubs = subscriptions
    .filter((s) => s.status === "active")
    .reduce((s, sub) => s + getSubscriptionMonthlyAZN(sub), 0);
  const goalShare = Number(((salary * goalPct) / 100).toFixed(2));
  const extraDebtShare = Number(((salary * extraDebtPct) / 100).toFixed(2));
  const freeToSpend = Number(
    (salary - mandatoryDebts - activeSubs - goalShare - extraDebtShare).toFixed(2)
  );
  const dailyBudget = Number((Math.max(0, freeToSpend) / 30).toFixed(2));

  const handleConfirm = () => {
    onApplyPayday(salary, Math.round(extraDebtShare), Math.round(goalShare));
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Maaşım Yatdı Bölüşdürücüsü"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-[#dcd9cf] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e6e4dd] pb-4">
          <div className="flex items-center gap-2.5">
            <Banknote className="h-5 w-5 text-[#0f5132]" />
            <div>
              <h2 className="text-base font-bold text-[#111315]">
                Maaşım Yatdı! Bölüşdürücü
              </h2>
              <p className="text-[11px] text-[#57534e]">
                Pulun xərclənmədən əvvəl 4 qutuya ağıllı şəkildə böl
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Bağla"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e4dd] text-[#57534e] hover:bg-[#eceae3] hover:text-[#111315]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Salary input */}
        <div className="mt-5">
          <label className="text-xs font-medium text-[#44403c]">
            Bu ay nə qədər maaş / gəlir aldın? (AZN)
          </label>
          <input
            type="number"
            min={100}
            step={50}
            value={salary}
            onChange={(e) => setSalary(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1.5 w-full rounded-xl border border-[#0f5132]/35 bg-[#f7f6f2] px-4 py-3 text-lg font-bold text-[#0f5132] outline-none focus:border-[#0f5132]"
          />
        </div>

        {/* Sliders */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#57534e]">Təcili fonda pay:</span>
              <span className="font-bold text-[#0f5132]">{goalPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={5}
              value={goalPct}
              onChange={(e) => setGoalPct(Number(e.target.value))}
              className="mt-2 w-full accent-[#0f5132]"
            />
          </div>

          <div className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#57534e]">Borca əlavə sürət:</span>
              <span className="font-bold text-[#b45309]">{extraDebtPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              step={5}
              value={extraDebtPct}
              onChange={(e) => setExtraDebtPct(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
          </div>
        </div>

        {/* 4 Boxes Breakdown */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5">
            <div className="text-[11px] text-[#be123c]">1. Kreditlər + Əlavə</div>
            <div className="mt-1 text-base font-bold text-[#111315]">
              {formatAZN(mandatoryDebts + extraDebtShare)}
            </div>
            <div className="text-[10px] text-[#78716c]">
              {formatAZN(mandatoryDebts)} min. + {formatAZN(extraDebtShare)} əlavə
            </div>
          </div>

          <div className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5">
            <div className="text-[11px] text-[#0369a1]">2. Abunəliklər</div>
            <div className="mt-1 text-base font-bold text-[#111315]">
              {formatAZN(activeSubs)}
            </div>
            <div className="text-[10px] text-[#78716c]">Aktiv aylıq planlar</div>
          </div>

          <div className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5">
            <div className="text-[11px] text-[#0f5132]">3. Təcili Fond / Hədəf</div>
            <div className="mt-1 text-base font-bold text-[#0f5132]">
              +{formatAZN(goalShare)}
            </div>
            <div className="text-[10px] text-[#78716c]">Kənara qoyulur</div>
          </div>

          <div className="rounded-2xl border border-[#0f5132]/30 bg-[#e8f4ee] p-3.5">
            <div className="text-[11px] text-[#14532d]">4. Sərbəst Xərcin</div>
            <div
              className={`mt-1 text-base font-bold ${
                freeToSpend >= 0 ? "text-[#111315]" : "text-[#be123c]"
              }`}
            >
              {formatAZN(freeToSpend)}
            </div>
            <div className="text-[10px] text-[#0f5132]">
              Gündəlik ~{formatAZN(dailyBudget)} / gün
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0f5132] py-3 text-sm font-semibold text-white transition hover:bg-[#0b3d26]"
        >
          <CheckCircle2 className="h-4 w-4" />
          Bu bölgünü tətbiq et
        </button>
      </div>
    </div>
  );
}
