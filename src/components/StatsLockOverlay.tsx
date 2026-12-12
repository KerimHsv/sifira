"use client";

import React from "react";
import { Lock, Sparkles } from "lucide-react";
import { MONTHLY_PRICE_AZN, TRIAL_DAYS } from "@/lib/subscriptionPlan";

interface StatsLockOverlayProps {
  title?: string;
  description?: string;
  compact?: boolean;
  onStartTrial: () => void;
  onOpenPricing: () => void;
  trialUsed?: boolean;
}

export default function StatsLockOverlay({
  title = "Statistikalar Premium plandadır",
  description = `Pulsuz planda əsas borc siyahısı açıqdır. Qrafikləri və detallı statistikaları görmək üçün ${TRIAL_DAYS} gün pulsuz sına.`,
  compact = false,
  onStartTrial,
  onOpenPricing,
  trialUsed = false,
}: StatsLockOverlayProps) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-[inherit] bg-[#f7f6f2]/88 p-4 text-center backdrop-blur-[6px]">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#0f5132]/30 bg-[#e8f4ee] text-[#0f5132]">
        <Lock className="h-4 w-4" />
      </div>
      <h3
        className={`mt-2.5 font-bold text-[#111315] ${
          compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"
        }`}
      >
        {title}
      </h3>
      {!compact && (
        <p className="mt-1 max-w-sm text-xs text-[#44403c]">{description}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {!trialUsed && (
          <button
            type="button"
            onClick={onStartTrial}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5132] px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-[#0f5132]/15 transition hover:bg-[#0b3d26]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {TRIAL_DAYS} gün pulsuz sına
          </button>
        )}
        <button
          type="button"
          onClick={onOpenPricing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dcd9cf] bg-[#f2f0ea] px-3.5 py-2 text-xs font-semibold text-[#111315] transition hover:bg-[#e0ddd3]"
        >
          {trialUsed
            ? `Premium-a keç (${MONTHLY_PRICE_AZN.toFixed(2)} ₼)`
            : "Planlara bax"}
        </button>
      </div>
    </div>
  );
}
