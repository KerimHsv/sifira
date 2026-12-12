"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  Banknote,
  Flame,
  Share2,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { ComparisonResult, Debt, PayoffStrategy } from "@/lib/types";
import {
  DebtFreeDateResult,
  HealthScoreResult,
  SafeToSpendResult,
} from "@/lib/insights";
import { formatAZN } from "@/lib/finance";
import StatsLockOverlay from "@/components/StatsLockOverlay";

interface OverviewTabProps {
  debts: Debt[];
  comparison: ComparisonResult;
  strategy: PayoffStrategy;
  setStrategy: (s: PayoffStrategy) => void;
  extraMonthly: number;
  setExtraMonthly: (v: number) => void;
  cashbackMonthly: number;
  setCashbackMonthly: (v: number) => void;
  roundUpTotal: number;
  roundUpStep: number;
  payoffThreshold: number;
  redirectedSubsMonthly: number;
  safeToSpend: SafeToSpendResult;
  debtFreeDate: DebtFreeDateResult;
  healthScore: HealthScoreResult;
  onOpenPayday: () => void;
  onOpenShareCard: () => void;
  onApplyRoundUpPayoff: () => void;
  lastPayoffNotice: string | null;
  canViewStats: boolean;
  trialUsed: boolean;
  onStartTrial: () => void;
  onOpenPricing: () => void;
}

export default function OverviewTab({
  debts,
  comparison,
  strategy,
  setStrategy,
  extraMonthly,
  setExtraMonthly,
  cashbackMonthly,
  setCashbackMonthly,
  roundUpTotal,
  roundUpStep,
  payoffThreshold,
  redirectedSubsMonthly,
  safeToSpend,
  debtFreeDate,
  healthScore,
  onOpenPayday,
  onOpenShareCard,
  onApplyRoundUpPayoff,
  lastPayoffNotice,
  canViewStats,
  trialUsed,
  onStartTrial,
  onOpenPricing,
}: OverviewTabProps) {
  const totalDebt = debts.reduce((s, d) => s + d.balance, 0);
  const totalMinPayment = debts.reduce((s, d) => s + d.minPayment, 0);
  const thresholdProgress = Math.min(
    100,
    Math.round((roundUpTotal / Math.max(1, payoffThreshold)) * 100)
  );
  const canTriggerPayoff = roundUpTotal >= payoffThreshold && totalDebt > 0;

  return (
    <div className="space-y-6">
      {lastPayoffNotice && (
        <div className="flex items-center gap-3 rounded-xl border border-[#0f5132]/25 bg-[#eef6f1] px-4 py-3 text-sm text-[#14532d]">
          <Sparkles className="h-4 w-4 shrink-0 text-[#0f5132]" />
          <span>{lastPayoffNotice}</span>
        </div>
      )}

      {/* Signature 3-Column Pro Fintech Strip: Safe-to-Spend | Debt-Free Countdown | Financial Health Score */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* 1. Safe-to-Spend Daily Allowance (PocketGuard) */}
        <div className="flex flex-col justify-between rounded-[24px] border border-[#0f5132]/20 bg-white p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0f5132]">
                Bu Gün Rahat Xərcləyə Bilərsən
              </span>
              <span
                suppressHydrationWarning
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  safeToSpend.status === "safe"
                    ? "bg-[#e8f4ee] text-[#0f5132]"
                    : safeToSpend.status === "tight"
                    ? "bg-[#fef3c7] text-[#b45309]"
                    : "bg-[#ffe4e6] text-[#be123c]"
                }`}
              >
                {safeToSpend.daysLeftInMonth} gün qalıb
              </span>
            </div>
            <p
              suppressHydrationWarning
              style={{ fontVariantNumeric: "tabular-nums" }}
              className="mt-2 text-3xl font-extrabold text-[#111315]"
            >
              {formatAZN(safeToSpend.dailyAmount)}
              <span className="ml-1 text-xs font-medium text-[#57534e]">
                / gün
              </span>
            </p>
            <p className="mt-1 text-xs text-[#57534e]">
              Ayın sonuna qalan sərbəst pul:{" "}
              <strong className="text-[#1c1917]">
                {formatAZN(safeToSpend.remainingMonth)}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenPayday}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#0f5132]/30 bg-[#eef6f1] py-2 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
          >
            <Banknote className="h-3.5 w-3.5" />
            Maaşım yatdı! (Bölüşdür)
          </button>
        </div>

        {/* 2. Exact Debt-Free Date Countdown */}
        <div className="flex flex-col justify-between rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div>
            <span className="text-xs font-semibold text-[#44403c]">
              Tam Borcsuz Olacağın Gün
            </span>
            <p className="mt-2 text-2xl font-extrabold text-[#0f5132] sm:text-3xl">
              {debtFreeDate.formattedDate}
            </p>
            <p
              style={{ fontVariantNumeric: "tabular-nums" }}
              className="mt-1 text-xs text-[#57534e]"
            >
              {debtFreeDate.isDebtFree
                ? "Təbriklər! Aktiv borcun yoxdur."
                : `${debtFreeDate.daysRemaining} gün qaldı · Sifira ilə ${comparison.monthsSaved} ay tez`}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#eceae3] bg-[#f7f6f2] px-3.5 py-2.5 text-xs">
            <span className="text-[#57534e]">Adi planla:</span>
            <span className="font-semibold text-[#44403c]">
              {comparison.baseline.months} ay →{" "}
              <strong className="text-[#0f5132]">
                {comparison.accelerated.months} ay
              </strong>
            </span>
          </div>
        </div>

        {/* 3. Financial Health Score (0-100) + Share Card (Free Aha-Moment!) */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#44403c]">
                Maliyyə Sağlamlıq Balın
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#111315]">
                  {healthScore.score}
                </span>
                <span
                  style={{ color: healthScore.color }}
                  className="text-xs font-bold"
                >
                  / 100 · {healthScore.tier}
                </span>
              </div>
              {healthScore.tips[0] && (
                <p className="mt-1.5 text-[11px] text-[#57534e]">
                  <strong className="text-[#0f5132]">
                    {healthScore.tips[0].boost}:
                  </strong>{" "}
                  {healthScore.tips[0].text}
                </p>
              )}
            </div>

            {/* Crisp SVG Ring Gauge */}
            <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" aria-hidden>
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="#e6e4dd"
                strokeWidth="6"
              />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke={healthScore.color}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${(healthScore.score / 100) * 163.36} 163.36`}
                transform="rotate(-90 32 32)"
              />
              <text
                x="32"
                y="36"
                textAnchor="middle"
                fill="#111315"
                fontSize="14"
                fontWeight="700"
              >
                {healthScore.score}
              </text>
            </svg>
          </div>

          <button
            type="button"
            onClick={onOpenShareCard}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#dcd9cf] bg-[#f2f0ea] py-2 text-xs font-semibold text-[#1c1917] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#0f5132]" />
            Hesabat kartını paylaş (.png)
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="flex items-center justify-between text-[#57534e]">
            <span className="text-xs font-semibold text-[#44403c]">
              Cəmi Borcun
            </span>
            <img
              src="/icons/3d/money.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-10 w-10 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
            />
          </div>
          <p className="mt-1 text-2xl font-bold text-[#111315]">
            {formatAZN(totalDebt)}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            {debts.length} kredit və taksit qalığı
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="flex items-center justify-between text-[#57534e]">
            <span className="text-xs font-semibold text-[#44403c]">
              Hər Ay Məcburi Ödəniş
            </span>
            <img
              src="/icons/3d/calendar.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-10 w-10 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
            />
          </div>
          <p className="mt-1 text-2xl font-bold text-[#111315]">
            {formatAZN(totalMinPayment)}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            Üstəlik hər ay əlavə: +
            {formatAZN(extraMonthly + cashbackMonthly + redirectedSubsMonthly)}
            {cashbackMonthly > 0 && (
              <span className="ml-1 text-[#0f5132]">
                (ƏDV/keşbek +{formatAZN(cashbackMonthly)})
              </span>
            )}
            {redirectedSubsMonthly > 0 && (
              <span className="ml-1 text-[#0f5132]">
                (dayandırılan abunəlikdən +{formatAZN(redirectedSubsMonthly)})
              </span>
            )}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#0f5132]/25 bg-[#eef6f1] p-5">
          <div className="flex items-center justify-between text-[#0f5132]">
            <span className="text-xs font-semibold text-[#14532d]">
              Yığılan Xırda Pul
            </span>
            <img
              src="/icons/3d/coin.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-10 w-10 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(16,185,129,0.28)]"
            />
          </div>
          <p className="mt-1 text-2xl font-bold text-[#0f5132]">
            {formatAZN(roundUpTotal)}
          </p>
          <div className="mt-2">
            <div className="flex items-center justify-between text-[11px] text-[#57534e]">
              <span>Hədəf: {formatAZN(payoffThreshold)}</span>
              <span>{thresholdProgress}%</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#eceae3]">
              <div
                className="h-full rounded-full bg-[#0f5132] transition-all"
                style={{ width: `${thresholdProgress}%` }}
              />
            </div>
          </div>
          {canTriggerPayoff && (
            <button
              onClick={onApplyRoundUpPayoff}
              className="mt-3 w-full rounded-lg bg-[#0f5132] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
            >
              Bu {formatAZN(roundUpTotal)}-ı borcdan çıx
            </button>
          )}
        </div>

        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="flex items-center justify-between text-[#57534e]">
            <span className="text-xs font-semibold text-[#44403c]">
              Cibində Qalan Faiz
            </span>
            <img
              src="/icons/3d/money-bag.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-10 w-10 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
            />
          </div>
          <p className="mt-1 text-2xl font-bold text-[#b45309]">
            {formatAZN(comparison.interestSaved)}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-[#0f5132]">
            <ArrowDownRight className="h-3.5 w-3.5" />
            Borcun {comparison.monthsSaved} ay daha tez bitir
          </p>
        </div>
      </div>

      {/* Zero-Debt Celebration Banner */}
      {totalDebt === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-[#0f5132]/25 bg-[#eef6f1] px-5 py-4">
          <div>
            <p className="text-sm font-bold text-[#0f5132]">
              🎉 Borcsuz Həyat Rejimi aktivdir!
            </p>
            <p className="mt-0.5 text-xs text-[#44403c]">
              Aktiv bank borcun yoxdur. Sol aşağıdakı <strong>+ Xərc yaz</strong>{" "}
              düyməsi ilə gündəlik xərclərini yaz, xırda pulların avtomatik
              yığım hədəflərinə toplansın.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenShareCard}
            className="rounded-full bg-[#0f5132] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0b3d26]"
          >
            Günah Çekini paylaş 🔥
          </button>
        </div>
      )}

      {/* Main Chart + Strategy Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-2">
          {!canViewStats && (
            <StatsLockOverlay
              title="Borc Azalma Qrafiki və Statistikalar"
              trialUsed={trialUsed}
              onStartTrial={onStartTrial}
              onOpenPricing={onOpenPricing}
            />
          )}
          <div className={!canViewStats ? "select-none blur-sm" : ""}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#111315]">
                Borcun Nə Vaxt Bitəcək?
              </h2>
              <p className="text-xs text-[#57534e]">
                Adi ödənişlə müqayisədə Sifira ({roundUpStep} ₼ xırda yığım +
                aylıq əlavə) fərqi
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-[#57534e]">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                Adi ödəniş ({comparison.baseline.months} ay)
              </span>
              <span className="flex items-center gap-1.5 text-[#0f5132]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0f5132]" />
                Sifira ilə ({comparison.accelerated.months} ay)
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={comparison.chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="accelGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f5132" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#0f5132" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#78716c" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#78716c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e4dd" />
                <XAxis
                  dataKey="label"
                  stroke="#78716c"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="#78716c"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#dcd9cf",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#111315",
                    boxShadow: "0 8px 20px rgba(17,19,21,0.08)",
                  }}
                  formatter={(value: number, name: string) => [
                    formatAZN(value),
                    name === "baselineBalance" ? "Adi plan" : "Sifira planı",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="baselineBalance"
                  stroke="#78716c"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fillOpacity={1}
                  fill="url(#baseGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="acceleratedBalance"
                  stroke="#0f5132"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#accelGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          </div>
        </div>

        {/* Strategy & Extra Payment Panel */}
        <div className="flex flex-col justify-between rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-[#111315]">
                Hansı Borcu Əvvəl Bağlayaq?
              </h2>
              <p className="mt-0.5 text-xs text-[#57534e]">
                Artıq pulun ilk olaraq hansı borcdan çıxılacağını seç
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                onClick={() => setStrategy("avalanche")}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  strategy === "avalanche"
                    ? "border-[#0f5132] bg-[#eef6f1]"
                    : "border-[#e6e4dd] bg-[#f7f6f2] hover:border-[#c7c3b8]"
                }`}
              >
                <Flame
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    strategy === "avalanche"
                      ? "text-[#0f5132]"
                      : "text-[#78716c]"
                  }`}
                />
                <div>
                  <div className="text-sm font-semibold text-[#111315]">
                    Ən baha faizli borcdan başla
                  </div>
                  <div className="text-xs text-[#57534e]">
                    Banka daha az faiz ödəmək üçün ən sərfəli üsul.
                  </div>
                </div>
              </button>

              <button
                onClick={() => setStrategy("snowball")}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  strategy === "snowball"
                    ? "border-[#0f5132] bg-[#eef6f1]"
                    : "border-[#e6e4dd] bg-[#f7f6f2] hover:border-[#c7c3b8]"
                }`}
              >
                <Snowflake
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    strategy === "snowball"
                      ? "text-[#0f5132]"
                      : "text-[#78716c]"
                  }`}
                />
                <div>
                  <div className="text-sm font-semibold text-[#111315]">
                    Ən kiçik borcdan başla
                  </div>
                  <div className="text-xs text-[#57534e]">
                    Xırda borcları tez bitirib motivasiya qazanmaq üçün.
                  </div>
                </div>
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#44403c]">
                  Hər ay əlavə nə qədər ödəyə bilərsən?
                </span>
                <span className="font-bold text-[#0f5132]">
                  +{formatAZN(extraMonthly)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={500}
                step={10}
                value={extraMonthly}
                onChange={(e) => setExtraMonthly(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#eceae3] accent-[#0f5132]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#78716c]">
                <span>0 ₼</span>
                <span>250 ₼</span>
                <span>500 ₼</span>
              </div>
            </div>

            <div className="rounded-xl border border-[#0f5132]/20 bg-[#f3f9f6] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#14532d]">
                  ƏDV Geri Al (17.5%) + Keşbek Boost
                </span>
                <span className="font-bold text-[#0f5132]">
                  +{formatAZN(cashbackMonthly)}/ay
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#57534e]">
                Nağdsız alış-verişdən qayıdan ƏDV və bank keşbekini borca yönəlt
              </p>
              <input
                type="range"
                min={0}
                max={200}
                step={5}
                value={cashbackMonthly}
                onChange={(e) => setCashbackMonthly(Number(e.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#dcebe3] accent-[#0f5132]"
              />
              <div className="mt-1 flex justify-between text-[10px] text-[#57534e]">
                <span>0 ₼</span>
                <span>100 ₼</span>
                <span>200 ₼</span>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5 text-xs">
            <div className="font-semibold text-[#1c1917]">
              Borcların bitmə sırası:
            </div>
            {comparison.accelerated.payoffOrder.length === 0 ? (
              <p className="mt-1.5 text-[#78716c]">Borc əlavə edilməyib.</p>
            ) : (
              <ol className="mt-2 space-y-1.5 text-[#57534e]">
                {comparison.accelerated.payoffOrder.slice(0, 4).map((ev, idx) => (
                  <li
                    key={ev.debtId}
                    className="flex items-center justify-between"
                  >
                    <span className="truncate pr-2">
                      {idx + 1}. {ev.name}
                    </span>
                    <span className="shrink-0 font-medium text-[#0f5132]">
                      {ev.paidOffMonth}-ci ay
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
