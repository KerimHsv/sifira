"use client";

import React, { useMemo, useState } from "react";
import { Check, CheckCircle2, Clock } from "lucide-react";
import { Debt, Subscription } from "@/lib/types";
import { convertToAZN, formatAZN } from "@/lib/finance";
import TelegramReminderCard from "@/components/TelegramReminderCard";

interface CalendarTabProps {
  debts: Debt[];
  subscriptions: Subscription[];
  paidItemIds: string[];
  onTogglePaid: (
    itemId: string,
    kind: "debt" | "subscription",
    title: string,
    amount: number,
    debtId?: string
  ) => void;
  isPro: boolean;
  trialUsed: boolean;
  onStartTrial: () => void;
  onOpenPricing: () => void;
}

interface CalendarBillItem {
  id: string;
  day: number;
  title: string;
  subtitle: string;
  amount: number;
  kind: "debt" | "subscription";
  debtId?: string;
}

const WEEKDAYS = ["B.e", "Ç.a", "Ç", "C.a", "C", "Ş", "B"];
const MONTHS_AZ = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "İyun",
  "İyul",
  "Avqust",
  "Sentyabr",
  "Oktyabr",
  "Noyabr",
  "Dekabr",
];

export default function CalendarTab({
  debts,
  subscriptions,
  paidItemIds,
  onTogglePaid,
  isPro,
  trialUsed,
  onStartTrial,
  onOpenPricing,
}: CalendarTabProps) {
  const now = useMemo(() => new Date(), []);
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDay = now.getDate();

  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekdayRaw = new Date(year, month, 1).getDay(); // 0=Sun
  const leadingBlanks = (firstWeekdayRaw + 6) % 7; // Monday=0

  const allItems = useMemo<CalendarBillItem[]>(() => {
    const items: CalendarBillItem[] = [];

    for (const d of debts) {
      const safeDay = Math.min(daysInMonth, Math.max(1, d.dueDay));
      items.push({
        id: `cal-debt-${year}-${month}-${d.id}`,
        day: safeDay,
        title: d.name,
        subtitle: `${d.bank} · Kredit ödənişi`,
        amount: d.minPayment,
        kind: "debt",
        debtId: d.id,
      });
    }

    for (const s of subscriptions) {
      if (s.status !== "active") continue;
      const parts = s.nextBillingDate.split("-").map(Number);
      const subDay = parts[2]
        ? Math.min(daysInMonth, Math.max(1, parts[2]))
        : 15;
      items.push({
        id: `cal-sub-${year}-${month}-${s.id}`,
        day: subDay,
        title: `${s.name} (${s.planName})`,
        subtitle: `${s.category} · Abunəlik`,
        amount: convertToAZN(s.price, s.currency),
        kind: "subscription",
      });
    }

    return items.sort((a, b) => a.day - b.day);
  }, [debts, subscriptions, daysInMonth, year, month]);

  const itemsByDay = useMemo(() => {
    const map: Record<number, CalendarBillItem[]> = {};
    for (const it of allItems) {
      if (!map[it.day]) map[it.day] = [];
      map[it.day].push(it);
    }
    return map;
  }, [allItems]);

  const stats = useMemo(() => {
    const total = allItems.reduce((s, i) => s + i.amount, 0);
    const paid = allItems
      .filter((i) => paidItemIds.includes(i.id))
      .reduce((s, i) => s + i.amount, 0);
    const paidCount = allItems.filter((i) => paidItemIds.includes(i.id)).length;
    return {
      total,
      paid,
      remaining: Math.max(0, total - paid),
      paidCount,
      totalCount: allItems.length,
    };
  }, [allItems, paidItemIds]);

  const displayedItems =
    selectedDay !== null ? itemsByDay[selectedDay] || [] : allItems;

  return (
    <div className="space-y-6">
      {/* Top 3 KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="text-xs font-semibold text-[#44403c]">
            Bu Ay Cəmi Ödənişlərin
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111315]">
            {formatAZN(stats.total)}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            {stats.totalCount} ödəniş ({debts.length} kredit +{" "}
            {stats.totalCount - debts.length} abunəlik)
          </p>
        </div>

        <div className="rounded-[24px] border border-[#0f5132]/25 bg-[#eef6f1] p-5">
          <div className="text-xs font-semibold text-[#14532d]">
            Artıq Ödədiklərin
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0f5132]">
            {formatAZN(stats.paid)}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            {stats.paidCount} / {stats.totalCount} ödəniş tamamlanıb
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="text-xs font-semibold text-[#44403c]">
            Bu Ay Qalan Ödənişlər
          </div>
          <p className="mt-2 text-2xl font-bold text-[#b45309]">
            {formatAZN(stats.remaining)}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            Gecikmə cəriməsinə düşməmək üçün izlə
          </p>
        </div>
      </div>

      {/* Calendar Grid + Chronological Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Grid */}
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#111315]">
                {MONTHS_AZ[month]} {year}
              </h2>
              <p className="text-xs text-[#57534e]">
                Günün üzərinə basaraq həmin günkü ödənişləri süz
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#57534e]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                Kredit
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                Abunəlik
              </span>
              {selectedDay !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  className="rounded-full bg-[#eceae3] px-2.5 py-0.5 text-[#111315] hover:bg-white/20"
                >
                  Hamısını göstər
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#78716c]">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1.5">
                {w}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {Array.from({ length: leadingBlanks }).map((_, idx) => (
              <div key={`blank-${idx}`} className="h-14 rounded-xl" />
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const dayItems = itemsByDay[day] || [];
              const hasDebt = dayItems.some((it) => it.kind === "debt");
              const hasSub = dayItems.some((it) => it.kind === "subscription");
              const allPaid =
                dayItems.length > 0 &&
                dayItems.every((it) => paidItemIds.includes(it.id));
              const isToday = day === todayDay;
              const isSelected = selectedDay === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() =>
                    setSelectedDay((prev) => (prev === day ? null : day))
                  }
                  className={`flex h-14 flex-col items-center justify-between rounded-xl border p-1.5 text-xs transition ${
                    isSelected
                      ? "border-[#0f5132] bg-[#e8f4ee] text-[#111315]"
                      : isToday
                      ? "border-[#0f5132] bg-[#eef6f1] text-[#0f5132] font-bold"
                      : dayItems.length > 0
                      ? "border-[#e6e4dd] bg-[#f7f6f2] text-[#1c1917] hover:border-[#c7c3b8]"
                      : "border-white/[0.04] bg-[#f7f6f2]/50 text-[#78716c] hover:border-[#e6e4dd]"
                  }`}
                >
                  <span className="font-semibold">{day}</span>
                  <div className="flex items-center gap-1">
                    {allPaid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0f5132]" />
                    ) : (
                      <>
                        {hasDebt && (
                          <span className="h-2 w-2 rounded-full bg-rose-400" />
                        )}
                        {hasSub && (
                          <span className="h-2 w-2 rounded-full bg-sky-400" />
                        )}
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chronological Checklist */}
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#111315]">
                {selectedDay !== null
                  ? `${selectedDay} ${MONTHS_AZ[month]} ödənişləri`
                  : "Bu Ayın Ödəniş Siyahısı"}
              </h3>
              <p className="text-xs text-[#57534e]">
                Ödədiyin maddələri işarələ — tarixçəyə düşsün
              </p>
            </div>
          </div>

          {displayedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e6e4dd] p-8 text-center text-xs text-[#78716c]">
              <Clock className="mx-auto mb-2 h-6 w-6 text-[#78716c]" />
              Bu gün üçün planlaşdırılmış ödəniş yoxdur.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {displayedItems.map((item) => {
                const isPaid = paidItemIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                      isPaid
                        ? "border-[#0f5132]/25 bg-[#f3f9f6] opacity-80"
                        : "border-[#e6e4dd] bg-[#f7f6f2]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl text-xs font-bold ${
                          item.kind === "debt"
                            ? "bg-[#ffe4e6] text-[#be123c]"
                            : "bg-[#e0f2fe] text-[#0369a1]"
                        }`}
                      >
                        <span>{item.day}</span>
                        <span className="text-[9px] font-normal uppercase opacity-75">
                          {MONTHS_AZ[month].slice(0, 3)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`truncate text-sm font-semibold ${
                            isPaid
                              ? "text-[#57534e] line-through"
                              : "text-[#111315]"
                          }`}
                        >
                          {item.title}
                        </div>
                        <div className="truncate text-[11px] text-[#57534e]">
                          {item.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-sm font-bold text-[#111315]">
                        {formatAZN(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onTogglePaid(
                            item.id,
                            item.kind,
                            item.title,
                            item.amount,
                            item.debtId
                          )
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                          isPaid
                            ? "bg-[#0f5132] text-white"
                            : "border border-[#dcd9cf] bg-[#f2f0ea] text-[#1c1917] hover:border-[#0f5132]/50 hover:text-[#0f5132]"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {isPaid ? "Ödənilib" : "Ödədim"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Telegram Payment Reminders (Pro) */}
      <TelegramReminderCard
        debts={debts}
        subscriptions={subscriptions}
        isPro={isPro}
        trialUsed={trialUsed}
        onStartTrial={onStartTrial}
        onOpenPricing={onOpenPricing}
      />
    </div>
  );
}
