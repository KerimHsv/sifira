"use client";

import React, { useEffect, useRef, useState } from "react";
import { Lock, Send, Sparkles, User, X } from "lucide-react";
import { FREE_MAX_AI_PER_DAY } from "@/lib/subscriptionPlan";
import {
  ChatMessage,
  Debt,
  PayoffStrategy,
  Subscription,
  Transaction,
} from "@/lib/types";

interface FloatingAiWidgetProps {
  debts: Debt[];
  transactions: Transaction[];
  subscriptions: Subscription[];
  roundUpStep: number;
  extraMonthly: number;
  strategy: PayoffStrategy;
  isPro: boolean;
  onOpenPricing: () => void;
}

const SERIOUS_PROMPTS = [
  "Abunəliklərimə ayda nə qədər pul gedir?",
  "Hansı borcumu əvvəl bağlayım?",
  "Xərclərimdə haradan qənaət edim?",
  "Ən baha faizli yoxsa ən kiçik borc?",
];

const ROAST_PROMPTS = [
  "Xərclərimi danla 🔥",
  "Abunəliklərimi üzümə vur 😂",
  "Niyə pulum çatmır?",
];

export default function FloatingAiWidget({
  debts,
  transactions,
  subscriptions,
  roundUpStep,
  extraMonthly,
  strategy,
  isPro,
  onOpenPricing,
}: FloatingAiWidgetProps) {
  const [open, setOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(true);
  const [tone, setTone] = useState<"serious" | "roast">("serious");
  const [dailyCount, setDailyCount] = useState<number>(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Salam! Mən **Sifira AI Köməkçisiyəm**.\n\nBorclarını, abunəliklərini və xərclərini canlı analiz edib suallarına cavab verə bilərəm. Nəyi hesablayaq?",
      timestamp: "İndi",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    if (!isPro && dailyCount >= FREE_MAX_AI_PER_DAY) {
      setMessages((prev) => [
        ...prev,
        {
          id: `limit-${Date.now()}`,
          role: "assistant",
          content: `Pulsuz planda gündəlik **${FREE_MAX_AI_PER_DAY} sual** limitin dolub. Limitsiz AI Köməkçi və **🔥 Danla Məni (Roast)** rejimi üçün **3 gün pulsuz sınağa** keçə bilərsən!`,
          timestamp: "İndi",
        },
      ]);
      onOpenPricing();
      return;
    }
    if (!isPro) setDailyCount((c) => c + 1);

    const now = new Date().toLocaleTimeString("az-AZ", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: trimmed, timestamp: now },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          debts,
          transactions,
          subscriptions,
          roundUpStep,
          extraMonthly,
          strategy,
          tone,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply || "Cavab hazırlana bilmədi.",
          timestamp: now,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "Bağlantı xətası baş verdi. Yenidən yoxlayın.",
          timestamp: now,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedText = (text: string) => {
    return text.split("\n").map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={i} className={line === "" ? "h-1.5" : "leading-relaxed"}>
          {parts.map((part, idx) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={idx} className="font-semibold text-[#111315]">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <React.Fragment key={idx}>{part}</React.Fragment>
            )
          )}
        </p>
      );
    });
  };

  return (
    <div className="fixed right-4 bottom-24 z-50 flex flex-col items-end gap-3 md:right-6 md:bottom-6">
      {/* Pop-up Chat Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Sifira AI Köməkçi"
          className="flex h-[500px] max-h-[72vh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[26px] border border-[#dcd9cf] bg-[#080c14]/95 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:w-[390px]"
        >
          {/* Header + Serious/Roast Mode Switcher */}
          <div className="border-b border-[#e6e4dd] px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/icons/3d/bulb.png"
                  alt=""
                  aria-hidden="true"
                  width={34}
                  height={34}
                  className="h-8 w-8 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
                />
                <div>
                  <h2 className="text-sm font-semibold text-[#111315]">
                    Sifira AI Köməkçi
                  </h2>
                  <p className="flex items-center gap-1 text-[11px] text-[#0f5132]">
                    <Sparkles className="h-3 w-3" />
                    {tone === "roast"
                      ? "Zarafatla Danla rejimi 🔥"
                      : isPro
                      ? "Limitsiz Pro AI · 0 ₼"
                      : `Pulsuz: ${Math.max(0, FREE_MAX_AI_PER_DAY - dailyCount)}/${FREE_MAX_AI_PER_DAY} sual qalıb`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Çatı bağla"
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e4dd] text-[#57534e] transition hover:bg-[#eceae3] hover:text-[#111315]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f7f6f2] p-1 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setTone("serious")}
                className={`rounded-full py-1 transition ${
                  tone === "serious"
                    ? "bg-[#0f5132] text-white"
                    : "text-[#57534e] hover:text-[#111315]"
                }`}
              >
                💼 Ciddi Məsləhətçi
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isPro) {
                    onOpenPricing();
                    return;
                  }
                  setTone("roast");
                }}
                className={`inline-flex items-center justify-center gap-1 rounded-full py-1 transition ${
                  tone === "roast" && isPro
                    ? "bg-[#111315] text-white"
                    : "text-[#57534e] hover:text-[#111315]"
                }`}
              >
                {!isPro && <Lock className="h-3 w-3 text-[#b45309]" />}
                🔥 Danla Məni (Roast)
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto p-4"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-2.5 ${
                  m.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                {m.role === "user" ? (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#eceae3] text-[#1c1917]">
                    <User className="h-3.5 w-3.5" />
                  </div>
                ) : (
                  <img
                    src="/icons/3d/bulb.png"
                    alt=""
                    aria-hidden="true"
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0 select-none object-contain pointer-events-none"
                  />
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] ${
                    m.role === "user"
                      ? "bg-[#0f5132] font-medium text-white"
                      : "border border-[#e6e4dd] bg-[#0d131f] text-[#1c1917]"
                  }`}
                >
                  {m.role === "user" ? (
                    <p>{m.content}</p>
                  ) : (
                    renderFormattedText(m.content)
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#57534e]">Hesablanır...</div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#e6e4dd] bg-[#f7f6f2]/60 px-3 py-2">
            {(tone === "roast" ? ROAST_PROMPTS : SERIOUS_PROMPTS).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="rounded-full border border-[#e6e4dd] bg-[#f2f0ea] px-2.5 py-1 text-[11px] text-[#44403c] transition hover:border-[#0f5132]/50 hover:text-[#0f5132]"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-[#e6e4dd] p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Sualını yaz..."
              className="flex-1 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] placeholder:text-[#78716c] outline-none focus:border-[#0f5132]"
            />
            <button
              type="submit"
              aria-label="Göndər"
              disabled={loading || !input.trim()}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f5132] text-white transition hover:bg-[#0b3d26] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Speech Bubble Above Icon ("Salam, sualın var?") */}
      {!open && showBubble && (
        <div className="relative flex items-center gap-2 rounded-2xl border border-[#0f5132]/30 bg-white/95 py-2 pr-2.5 pl-3.5 text-xs font-medium text-[#111315] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.75)] backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="text-left transition hover:text-[#0f5132]"
          >
            Salam, sualın var?
          </button>
          <button
            type="button"
            aria-label="Mesajı gizlət"
            onClick={() => setShowBubble(false)}
            className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[#78716c] transition hover:bg-[#eceae3] hover:text-[#1c1917]"
          >
            <X className="h-3 w-3" />
          </button>
          {/* Little pointer triangle down toward button */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 border-r border-b border-[#0f5132]/30 bg-white"
          />
        </div>
      )}

      {/* Floating Circular AI Icon Trigger */}
      <button
        type="button"
        aria-label={open ? "AI Köməkçini bağla" : "AI Köməkçini aç"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-[#0f5132]/50 bg-white shadow-[0_14px_34px_-6px_rgba(16,185,129,0.5)] transition duration-200 hover:scale-105 hover:border-emerald-300 active:scale-95"
      >
        {open ? (
          <X className="h-5 w-5 text-[#0f5132]" />
        ) : (
          <img
            src="/icons/3d/bulb.png"
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className="h-10 w-10 select-none object-contain pointer-events-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)] transition-transform duration-200 group-hover:-translate-y-0.5"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-[#0a0f18] bg-[#0f5132]"
        />
      </button>
    </div>
  );
}
