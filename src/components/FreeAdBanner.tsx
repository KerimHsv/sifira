"use client";

import React from "react";
import { Megaphone, Sparkles } from "lucide-react";
import { MONTHLY_PRICE_AZN, TRIAL_DAYS } from "@/lib/subscriptionPlan";

interface FreeAdBannerProps {
  onOpenPricing: () => void;
}

export default function FreeAdBanner({ onOpenPricing }: FreeAdBannerProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e4dd] bg-gradient-to-r from-[#fef9ee] via-[#faf7f0] to-white px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#fef3c7] text-[#b45309]">
          <Megaphone className="h-4 w-4" />
        </span>
        <div className="text-xs">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#eceae3] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#44403c]">
              Reklam
            </span>
            <span className="font-semibold text-[#1c1917]">
              Pulsuz planda reklam göstərilir
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#57534e]">
            Reklamları tam yığışdırmaq və bütün borc statistikalarını açmaq üçün{" "}
            {TRIAL_DAYS} gün pulsuz sına (sonra cəmi {MONTHLY_PRICE_AZN.toFixed(2)}{" "}
            ₼/ay).
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenPricing}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e8f4ee] px-3.5 py-1.5 text-xs font-semibold text-[#0f5132] ring-1 ring-[#0f5132]/25 transition hover:bg-[#d7ebe0]"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Reklamsız keç ({TRIAL_DAYS} gün pulsuz)
      </button>
    </div>
  );
}
