"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Flame, Pencil, Plus, Trash2 } from "lucide-react";
import {
  CategoryBudget,
  Debt,
  SavingsGoal,
  Subscription,
  Transaction,
} from "@/lib/types";
import { formatAZN, getSubscriptionMonthlyAZN } from "@/lib/finance";
import StatsLockOverlay from "@/components/StatsLockOverlay";

interface BudgetGoalsTabProps {
  monthlyIncome: number;
  setMonthlyIncome: (v: number) => void;
  cashAssets: number;
  setCashAssets: (v: number) => void;
  debts: Debt[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  budgets: CategoryBudget[];
  onUpdateBudget: (category: string, limit: number) => void;
  goals: SavingsGoal[];
  completedChallengeIds: string[];
  onToggleChallenge: (id: string) => void;
  onAddGoal: (goal: Omit<SavingsGoal, "id">) => void;
  onUpdateGoal: (id: string, goal: Omit<SavingsGoal, "id">) => void;
  onContributeGoal: (id: string, amount: number) => void;
  onDeleteGoal: (id: string) => void;
  canViewStats: boolean;
  trialUsed: boolean;
  onStartTrial: () => void;
  onOpenPricing: () => void;
}

const WEEKLY_CHALLENGES = [
  {
    id: "ch-coffee",
    title: "3 gün kofe alma",
    reward: "+18 ₼ qənaət",
    desc: "Kofeni evdə dəmlə, qalan pulu borc fonduna yaz.",
  },
  {
    id: "ch-weekend",
    title: "Həftəsonu 0 ₼ boş xərc",
    reward: "+40 ₼ qənaət",
    desc: "Şənbə-bazar çatdırılma və impulsiv alış-veriş etmə.",
  },
  {
    id: "ch-sub",
    title: "1 artıq abunəliyi dayandır",
    reward: "+20 ₼ / ay",
    desc: "Son 2 həftə açmadığın 1 proqramı dayandır.",
  },
  {
    id: "ch-lunch",
    title: "2 gün işə evdən yemək apar",
    reward: "+25 ₼ qənaət",
    desc: "Kafe/Wolt yerinə ev yeməyi ilə cibini qoru.",
  },
];

export default function BudgetGoalsTab({
  monthlyIncome,
  setMonthlyIncome,
  cashAssets,
  setCashAssets,
  debts,
  subscriptions,
  transactions,
  budgets,
  onUpdateBudget,
  goals,
  completedChallengeIds,
  onToggleChallenge,
  onAddGoal,
  onUpdateGoal,
  onContributeGoal,
  onDeleteGoal,
  canViewStats,
  trialUsed,
  onStartTrial,
  onOpenPricing,
}: BudgetGoalsTabProps) {
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalCurrent, setGoalCurrent] = useState("0");

  const summary = useMemo(() => {
    const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
    const monthlyDebtMin = debts.reduce((s, d) => s + d.minPayment, 0);
    const monthlySubs = subscriptions
      .filter((s) => s.status === "active")
      .reduce((s, sub) => s + getSubscriptionMonthlyAZN(sub), 0);
    const monthlySpent = transactions.reduce((s, t) => s + t.amount, 0);
    const totalOutflow = monthlyDebtMin + monthlySubs + monthlySpent;
    const leftover = monthlyIncome - totalOutflow;
    const totalGoalsSaved = goals.reduce((s, g) => s + g.currentAmount, 0);
    const totalAssets = cashAssets + totalGoalsSaved;
    const netWorth = totalAssets - totalDebt;

    const spentByCat: Record<string, number> = {};
    for (const tx of transactions) {
      spentByCat[tx.category] = (spentByCat[tx.category] || 0) + tx.amount;
    }

    const pct = (part: number) =>
      monthlyIncome > 0
        ? Math.min(100, Math.round((part / monthlyIncome) * 100))
        : 0;

    return {
      totalDebt,
      monthlyDebtMin,
      monthlySubs,
      monthlySpent,
      leftover,
      totalAssets,
      netWorth,
      spentByCat,
      debtPct: pct(monthlyDebtMin),
      subPct: pct(monthlySubs),
      spentPct: pct(monthlySpent),
      leftPct: Math.max(0, 100 - pct(monthlyDebtMin) - pct(monthlySubs) - pct(monthlySpent)),
    };
  }, [debts, subscriptions, transactions, monthlyIncome, cashAssets, goals]);

  const resetGoalForm = () => {
    setEditingGoalId(null);
    setGoalName("");
    setGoalTarget("");
    setGoalCurrent("0");
    setShowGoalForm(false);
  };

  const openEditGoal = (g: SavingsGoal) => {
    setEditingGoalId(g.id);
    setGoalName(g.name);
    setGoalTarget(String(g.targetAmount));
    setGoalCurrent(String(g.currentAmount));
    setShowGoalForm(true);
  };

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = parseFloat(goalTarget);
    const c = parseFloat(goalCurrent) || 0;
    if (!goalName.trim() || !Number.isFinite(t) || t <= 0) return;

    const payload = {
      name: goalName.trim(),
      targetAmount: t,
      currentAmount: Math.max(0, c),
    };

    if (editingGoalId) {
      onUpdateGoal(editingGoalId, payload);
    } else {
      onAddGoal(payload);
    }
    resetGoalForm();
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Net Worth + Monthly Income Flow */}
      <div className="relative overflow-hidden rounded-[24px]">
        {!canViewStats && (
          <StatsLockOverlay
            title="Gəlir Axını və Xalis Sərvət Statistikaları"
            trialUsed={trialUsed}
            onStartTrial={onStartTrial}
            onOpenPricing={onOpenPricing}
          />
        )}
        <div className={`grid grid-cols-1 gap-4 lg:grid-cols-12 ${!canViewStats ? "select-none blur-sm" : ""}`}>
        {/* Cash Flow / Income Distribution */}
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#111315]">
                Maaşın Hara Gedir? (Gəlir Bölgüsü)
              </h2>
              <p className="text-xs text-[#57534e]">
                Aylıq gəlirini yaz — borc, abunəlik və xərclərdən sonra əlində nə
                qaldığını gör
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-1.5">
              <span className="text-xs text-[#57534e]">Aylıq gəlir:</span>
              <input
                type="number"
                min={0}
                step={50}
                value={monthlyIncome}
                onChange={(e) =>
                  setMonthlyIncome(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-24 bg-transparent text-right text-sm font-bold text-[#0f5132] outline-none"
              />
              <span className="text-xs font-semibold text-[#57534e]">₼</span>
            </div>
          </div>

          {/* Stacked visual bar */}
          <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-[#f2f0ea]">
            <div
              style={{ width: `${summary.debtPct}%` }}
              className="bg-rose-400 transition-all"
              title={`Borclar: ${summary.debtPct}%`}
            />
            <div
              style={{ width: `${summary.subPct}%` }}
              className="bg-sky-400 transition-all"
              title={`Abunəliklər: ${summary.subPct}%`}
            />
            <div
              style={{ width: `${summary.spentPct}%` }}
              className="bg-amber-400 transition-all"
              title={`Gündəlik xərclər: ${summary.spentPct}%`}
            />
            <div
              style={{ width: `${summary.leftPct}%` }}
              className="bg-[#0f5132] transition-all"
              title={`Əlində qalan: ${summary.leftPct}%`}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#eceae3] bg-[#f7f6f2] p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-[#57534e]">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                Borclar ({summary.debtPct}%)
              </div>
              <div className="mt-1 text-sm font-bold text-[#111315]">
                {formatAZN(summary.monthlyDebtMin)}
              </div>
            </div>

            <div className="rounded-xl border border-[#eceae3] bg-[#f7f6f2] p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-[#57534e]">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                Abunəlik ({summary.subPct}%)
              </div>
              <div className="mt-1 text-sm font-bold text-[#111315]">
                {formatAZN(summary.monthlySubs)}
              </div>
            </div>

            <div className="rounded-xl border border-[#eceae3] bg-[#f7f6f2] p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-[#57534e]">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                Xərclər ({summary.spentPct}%)
              </div>
              <div className="mt-1 text-sm font-bold text-[#111315]">
                {formatAZN(summary.monthlySpent)}
              </div>
            </div>

            <div className="rounded-xl border border-[#0f5132]/20 bg-[#eef6f1] p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-[#0f5132]">
                <span className="h-2 w-2 rounded-full bg-[#0f5132]" />
                Əlində qalan
              </div>
              <div
                className={`mt-1 text-sm font-bold ${
                  summary.leftover >= 0 ? "text-[#0f5132]" : "text-[#be123c]"
                }`}
              >
                {formatAZN(summary.leftover)}
              </div>
            </div>
          </div>
        </div>

        {/* Net Worth Card (Varlıq - Borc) */}
        <div className="flex flex-col justify-between rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#111315]">
                  Xalis Maliyyə Vəziyyətin
                </h2>
                <p className="text-xs text-[#57534e]">
                  Əlindəki pullar minus ümumi borcların
                </p>
              </div>
              <img
                src="/icons/3d/wallet.png"
                alt=""
                aria-hidden="true"
                width={42}
                height={42}
                className="h-10 w-10 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
              />
            </div>

            <p
              className={`mt-4 text-3xl font-bold ${
                summary.netWorth >= 0 ? "text-[#0f5132]" : "text-[#b45309]"
              }`}
            >
              {formatAZN(summary.netWorth)}
            </p>
          </div>

          <div className="mt-4 space-y-2.5 border-t border-[#e6e4dd] pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#57534e]">Nağd / Kart əmanətin:</span>
              <div className="flex items-center gap-1.5 rounded-lg border border-[#e6e4dd] bg-[#f7f6f2] px-2.5 py-1">
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={cashAssets}
                  onChange={(e) =>
                    setCashAssets(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-20 bg-transparent text-right font-semibold text-[#111315] outline-none"
                />
                <span className="text-[#57534e]">₼</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#57534e]">
                Ümumi varlıq (Əmanət + Hədəflər):
              </span>
              <span className="font-semibold text-[#0f5132]">
                +{formatAZN(summary.totalAssets)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#57534e]">Ümumi borcların:</span>
              <span className="font-semibold text-[#be123c]">
                -{formatAZN(summary.totalDebt)}
              </span>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Row 2: Category Budget Limits + Savings Goals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Budgets */}
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-6">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#111315]">
              Aylıq Xərc Limitlərin
            </h3>
            <p className="text-xs text-[#57534e]">
              Hər kateqoriyaya aylıq limit qoy — limiti keçəndə qırmızı
              xəbərdarlıq gör
            </p>
          </div>

          <div className="space-y-3.5">
            {budgets.map((b) => {
              const spent = summary.spentByCat[b.category] || 0;
              const ratio = b.limit > 0 ? (spent / b.limit) * 100 : 0;
              const isOver = spent > b.limit;
              const isNear = !isOver && ratio >= 80;

              return (
                <div
                  key={b.category}
                  className="rounded-xl border border-[#eceae3] bg-[#f7f6f2] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111315]">
                        {b.category}
                      </span>
                      {isOver && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-[#be123c]">
                          <AlertTriangle className="h-3 w-3" />
                          Limiti keçdin!
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-semibold ${
                          isOver ? "text-[#be123c]" : "text-[#44403c]"
                        }`}
                      >
                        {formatAZN(spent)}
                      </span>
                      <span className="text-[#78716c]">/</span>
                      <input
                        type="number"
                        min={10}
                        step={10}
                        value={b.limit}
                        onChange={(e) =>
                          onUpdateBudget(
                            b.category,
                            Math.max(10, Number(e.target.value) || 10)
                          )
                        }
                        className="w-16 rounded-md border border-[#e6e4dd] bg-white px-1.5 py-0.5 text-right text-xs font-semibold text-[#0f5132] outline-none"
                      />
                      <span className="text-[#78716c]">₼</span>
                    </div>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOver
                          ? "bg-rose-500"
                          : isNear
                          ? "bg-amber-400"
                          : "bg-[#0f5132]"
                      }`}
                      style={{ width: `${Math.min(100, Math.round(ratio))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Savings Goals */}
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#111315]">
                Yığım Hədəflərin
              </h3>
              <p className="text-xs text-[#57534e]">
                Təcili fond, tətil və ya böyük alış-veriş üçün pul yığ
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (showGoalForm && !editingGoalId) {
                  setShowGoalForm(false);
                } else {
                  resetGoalForm();
                  setShowGoalForm(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
            >
              <Plus className="h-3.5 w-3.5" />
              Yeni hədəf
            </button>
          </div>

          {showGoalForm && (
            <form
              onSubmit={handleGoalSubmit}
              className="mb-4 space-y-3 rounded-2xl border border-[#0f5132]/25 bg-[#f7f6f2] p-4"
            >
              <input
                required
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="Hədəfin adı (məs: Təcili fond, Maşın)"
                className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  type="number"
                  min={10}
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  placeholder="Hədəf məbləğ (₼)"
                  className="rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
                />
                <input
                  type="number"
                  min={0}
                  value={goalCurrent}
                  onChange={(e) => setGoalCurrent(e.target.value)}
                  placeholder="İndi yığılan (₼)"
                  className="rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={resetGoalForm}
                  className="rounded-lg border border-[#e6e4dd] px-3 py-1.5 text-xs text-[#44403c]"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0f5132] px-4 py-1.5 text-xs font-semibold text-white"
                >
                  {editingGoalId ? "Yadda saxla" : "Əlavə et"}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {goals.map((g) => {
              const pct =
                g.targetAmount > 0
                  ? Math.min(
                      100,
                      Math.round((g.currentAmount / g.targetAmount) * 100)
                    )
                  : 0;
              return (
                <div
                  key={g.id}
                  className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-[#111315]">{g.name}</h4>
                      <p className="mt-0.5 text-xs text-[#57534e]">
                        <strong className="text-[#0f5132]">
                          {formatAZN(g.currentAmount)}
                        </strong>{" "}
                        / {formatAZN(g.targetAmount)} ({pct}%)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditGoal(g)}
                        className="text-[#57534e] transition hover:text-[#111315]"
                        title="Düzəliş et"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(g.id)}
                        className="text-[#78716c] transition hover:text-[#be123c]"
                        title="Sil"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-[#0f5132] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-[#78716c]">
                      Qalıq:{" "}
                      {formatAZN(Math.max(0, g.targetAmount - g.currentAmount))}
                    </span>
                    <button
                      type="button"
                      onClick={() => onContributeGoal(g.id, 50)}
                      className="rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-3 py-1 text-[11px] font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
                    >
                      +50 ₼ əlavə et
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Weekly Savings Micro-Challenges (Revolut / Monzo Gamification) */}
      <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Flame className="h-5 w-5 text-[#b45309]" />
            <div>
              <h3 className="text-base font-bold text-[#111315]">
                Həftəlik Qənaət Çəllencləri
              </h3>
              <p className="text-xs text-[#57534e]">
                Kiçik hədəfləri tamamla, ardıcıllıq (streak) yığ və maliyyə
                balını qaldır
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-3 py-1 text-xs font-semibold text-[#0f5132]">
            🔥 {completedChallengeIds.length} / {WEEKLY_CHALLENGES.length}{" "}
            tamamlanıb
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WEEKLY_CHALLENGES.map((ch) => {
            const done = completedChallengeIds.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onToggleChallenge(ch.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  done
                    ? "border-[#0f5132]/40 bg-[#e8f4ee]"
                    : "border-[#e6e4dd] bg-[#f7f6f2] hover:border-[#c7c3b8]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#e8f4ee] px-2 py-0.5 text-[10px] font-bold text-[#0f5132]">
                      {ch.reward}
                    </span>
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        done ? "text-[#0f5132]" : "text-[#78716c]"
                      }`}
                    />
                  </div>
                  <h4
                    className={`mt-2.5 text-sm font-bold ${
                      done ? "text-[#14532d] line-through" : "text-[#111315]"
                    }`}
                  >
                    {ch.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#57534e]">{ch.desc}</p>
                </div>
                <span className="mt-3 text-[11px] font-semibold text-[#0f5132]">
                  {done ? "Tamamlandı ✅" : "Tamamlandı işarələ →"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
