"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BellRing, CheckCircle2, Send } from "lucide-react";
import { Debt, Subscription } from "@/lib/types";
import { formatAZN, getSubscriptionMonthlyAZN } from "@/lib/finance";
import StatsLockOverlay from "@/components/StatsLockOverlay";

interface TelegramReminderCardProps {
  debts: Debt[];
  subscriptions: Subscription[];
  isPro: boolean;
  trialUsed: boolean;
  onStartTrial: () => void;
  onOpenPricing: () => void;
}

const TG_STORAGE_KEY = "sifira_telegram_cfg_v1";

export default function TelegramReminderCard({
  debts,
  subscriptions,
  isPro,
  trialUsed,
  onStartTrial,
  onOpenPricing,
}: TelegramReminderCardProps) {
  const [chatId, setChatId] = useState("");
  const [botToken, setBotToken] = useState("");
  const [remindDebts, setRemindDebts] = useState(true);
  const [remindSubs, setRemindSubs] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.chatId === "string") setChatId(parsed.chatId);
        if (typeof parsed.botToken === "string") setBotToken(parsed.botToken);
        if (typeof parsed.remindDebts === "boolean")
          setRemindDebts(parsed.remindDebts);
        if (typeof parsed.remindSubs === "boolean")
          setRemindSubs(parsed.remindSubs);
        if (typeof parsed.weeklyDigest === "boolean")
          setWeeklyDigest(parsed.weeklyDigest);
      }
    } catch {
      // Ignore
    }
  }, []);

  const saveConfig = (next: {
    chatId: string;
    botToken: string;
    remindDebts: boolean;
    remindSubs: boolean;
    weeklyDigest: boolean;
  }) => {
    try {
      localStorage.setItem(TG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const previewText = useMemo(() => {
    const nextDebt = debts[0];
    const nextSub = subscriptions.find((s) => s.status === "active");
    const lines = ["🔔 Sifira Ödəniş Xatırlatması"];
    if (nextDebt) {
      lines.push(
        `• Kredit: ${nextDebt.name} — ${formatAZN(nextDebt.minPayment)} (ayın ${nextDebt.dueDay}-i)`
      );
    }
    if (nextSub) {
      lines.push(
        `• Abunəlik: ${nextSub.name} — ${formatAZN(getSubscriptionMonthlyAZN(nextSub))} (${nextSub.nextBillingDate})`
      );
    }
    lines.push("Vaxtında ödə ki, gecikmə cəriməsi (15–30 ₼) yazılmasın!");
    return lines.join("\n");
  }, [debts, subscriptions]);

  const handleTestSend = async () => {
    setSending(true);
    setStatusMsg(null);
    saveConfig({ chatId, botToken, remindDebts, remindSubs, weeklyDigest });

    try {
      const res = await fetch("/api/telegram/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId,
          botToken,
          message: previewText,
        }),
      });
      const data = await res.json();
      setStatusMsg(data.message || data.error || "Tamamlandı.");
    } catch {
      setStatusMsg("Göndərilərkən xəta baş verdi.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-[24px] border border-[#e6e4dd] bg-white p-5">
      {!isPro && (
        <StatsLockOverlay
          title="Telegram Ödəniş Xatırlatmaları (Pro)"
          description="Kredit və abunəlik vaxtına 2–3 gün qalmış birbaşa Telegram-a bildiriş al — gecikmə cəriməsindən qorun."
          trialUsed={trialUsed}
          onStartTrial={onStartTrial}
          onOpenPricing={onOpenPricing}
        />
      )}

      <div className={!isPro ? "select-none blur-sm" : ""}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e0f2fe] px-2.5 py-0.5 text-[11px] font-semibold text-[#0369a1]">
              <BellRing className="h-3 w-3" />
              Telegram Bot · 0 ₼ bildiriş
            </div>
            <h3 className="mt-2 text-sm font-bold text-[#111315] sm:text-base">
              Ödəniş vaxtını Telegram-da xatırlat
            </h3>
            <p className="mt-0.5 text-xs text-[#57534e]">
              1 gecikmə cəriməsindən (15–30 ₼) qorunmaq belə abunəliyin pulunu 5
              qat çıxarır.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] text-[#57534e]">
                  Telegram Chat ID (@userinfobot)
                </label>
                <input
                  value={chatId}
                  onChange={(e) => {
                    setChatId(e.target.value);
                    saveConfig({
                      chatId: e.target.value,
                      botToken,
                      remindDebts,
                      remindSubs,
                      weeklyDigest,
                    });
                  }}
                  placeholder="Məs: 512345678"
                  className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-[#57534e]">
                  Bot Token (@BotFather · istəyə bağlı)
                </label>
                <input
                  type="password"
                  value={botToken}
                  onChange={(e) => {
                    setBotToken(e.target.value);
                    saveConfig({
                      chatId,
                      botToken: e.target.value,
                      remindDebts,
                      remindSubs,
                      weeklyDigest,
                    });
                  }}
                  placeholder="123456:ABC-DEF..."
                  className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-1.5 text-[#44403c]">
                <input
                  type="checkbox"
                  checked={remindDebts}
                  onChange={(e) => setRemindDebts(e.target.checked)}
                  className="accent-[#0f5132]"
                />
                Kreditdən 3 gün əvvəl
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-1.5 text-[#44403c]">
                <input
                  type="checkbox"
                  checked={remindSubs}
                  onChange={(e) => setRemindSubs(e.target.checked)}
                  className="accent-[#0f5132]"
                />
                Abunəlikdən 2 gün əvvəl
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-1.5 text-[#44403c]">
                <input
                  type="checkbox"
                  checked={weeklyDigest}
                  onChange={(e) => setWeeklyDigest(e.target.checked)}
                  className="accent-[#0f5132]"
                />
                Həftəlik xülasə
              </label>
            </div>

            <button
              type="button"
              disabled={sending}
              onClick={handleTestSend}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369a1] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#075985] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? "Göndərilir..." : "Test Xatırlatması Göndər"}
            </button>

            {statusMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[#0f5132]/25 bg-[#eef6f1] px-3 py-2 text-xs text-[#14532d]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                <span>{statusMsg}</span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#78716c]">
              Telegram Mesaj Önizləməsi
            </span>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#1c1917]">
              {previewText}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
