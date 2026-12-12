"use client";

import React, { useState } from "react";
import { Bot, Send, Sparkles, User } from "lucide-react";
import {
  ChatMessage,
  Debt,
  PayoffStrategy,
  Subscription,
  Transaction,
} from "@/lib/types";

interface CoachTabProps {
  debts: Debt[];
  transactions: Transaction[];
  subscriptions: Subscription[];
  roundUpStep: number;
  extraMonthly: number;
  strategy: PayoffStrategy;
}

const QUICK_PROMPTS = [
  "Abunəliklərimdə nə qədər pul gedir?",
  "Hansı borcumu əvvəl bağlamalıyam?",
  "Xərclərimdə haradan qənaət edə bilərəm?",
  "Uçqun yoxsa Qar topu metodu mənim üçün yaxşıdır?",
];

export default function CoachTab({
  debts,
  transactions,
  subscriptions,
  roundUpStep,
  extraMonthly,
  strategy,
}: CoachTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Salam! Mən **Sifira Ağıllı Maliyyə Köməkçisiyəm** (tam lokal və pulsuz işləyirəm).\n\nBorclarınızı, faiz dərəcələrinizi və xərclərinizi canlı analiz edib sizə ən sərfəli sıfırlama planını deyə bilərəm. Aşağıdakı hazır suallardan birinə toxunun və ya öz sualınızı yazın!",
      timestamp: "İndi",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const now = new Date().toLocaleTimeString("az-AZ", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: now,
    };

    setMessages((prev) => [...prev, userMsg]);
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
          content: "Bağlantı xətası baş verdi. Zəhmət olmasa yenidən yoxlayın.",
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
        <p key={i} className={line === "" ? "h-2" : "leading-relaxed"}>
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
    <div className="flex h-[calc(100vh-14rem)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-[#e6e4dd] bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#e6e4dd] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <img
            src="/icons/3d/magic.png"
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
          />
          <div>
            <h2 className="text-sm font-semibold text-[#111315]">
              Sifira Ağıllı Köməkçi
            </h2>
            <p className="text-[11px] text-[#0f5132]">
              Aktiv · 0 ₼ lokal maliyyə analizi
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#0f5132]/25 bg-[#eef6f1] px-2.5 py-1 text-[11px] font-medium text-[#0f5132]">
          <Sparkles className="h-3 w-3" />
          Canlı rəqəmlərlə
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${
              m.role === "user" ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                m.role === "user"
                  ? "bg-[#eceae3] text-[#1c1917]"
                  : "bg-[#e8f4ee] text-[#0f5132]"
              }`}
            >
              {m.role === "user" ? (
                <User className="h-4 w-4" />
              ) : (
                <Bot className="h-4 w-4" />
              )}
            </div>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                m.role === "user"
                  ? "bg-[#0f5132] text-white font-medium"
                  : "border border-[#e6e4dd] bg-[#f2f0ea]/80 text-[#1c1917]"
              }`}
            >
              {m.role === "user" ? (
                <p>{m.content}</p>
              ) : (
                renderFormattedText(m.content)
              )}
              <div
                className={`mt-1.5 text-[10px] ${
                  m.role === "user" ? "text-slate-900/70" : "text-[#78716c]"
                }`}
              >
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-[#57534e]">Hesablanır...</div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2 border-t border-[#e6e4dd]/80 bg-[#f2f0ea]/50 px-4 py-2.5">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => sendQuestion(q)}
            className="rounded-full border border-[#e6e4dd] bg-white px-3 py-1 text-xs text-[#44403c] transition hover:border-[#0f5132]/50 hover:text-[#0f5132]"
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
        className="flex items-center gap-2 border-t border-[#e6e4dd] p-3.5"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Sualınızı yazın (məs: hansı krediti əvvəl bağlayım?)"
          className="flex-1 rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3.5 py-2.5 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center rounded-xl bg-[#0f5132] px-4 py-2.5 text-white transition hover:bg-[#0b3d26] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
