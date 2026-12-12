"use client";

import React, { useState } from "react";
import {
  Check,
  CreditCard,
  Crown,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  X,
} from "lucide-react";
import {
  EffectivePlanInfo,
  LIFETIME_PRICE_AZN,
  MONTHLY_PRICE_AZN,
  TRIAL_DAYS,
} from "@/lib/subscriptionPlan";

interface PricingModalProps {
  open: boolean;
  onClose: () => void;
  effectivePlan: EffectivePlanInfo;
  onSelectPlan: (tier: "free" | "trial") => void;
  onPaidActivated: (tier: "monthly" | "lifetime", activatedAt: string) => void;
}

export default function PricingModal({
  open,
  onClose,
  effectivePlan,
  onSelectPlan,
  onPaidActivated,
}: PricingModalProps) {
  const [checkoutPlan, setCheckoutPlan] = useState<"monthly" | "lifetime" | null>(
    null
  );
  const [redeemCode, setRedeemCode] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState<
    "epoint" | "payriff" | null
  >(null);

  if (!open) return null;

  const handleCardCheckout = async (provider: "epoint" | "payriff") => {
    if (!checkoutPlan || checkoutLoading) return;
    setCheckoutLoading(provider);
    setRedeemError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, plan: checkoutPlan }),
      });
      const data = await res.json();
      if (!res.ok || !data.paymentUrl) {
        setRedeemError(
          data.error || "Ödəniş şlüzü hələ aktivləşdirilməyib."
        );
      } else {
        window.location.href = data.paymentUrl;
      }
    } catch {
      setRedeemError("Ödəniş serveri ilə əlaqə xətası.");
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleChooseFreeOrTrial = (tier: "free" | "trial") => {
    onSelectPlan(tier);
    setCheckoutPlan(null);
    onClose();
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemCode.trim() || redeemLoading) return;
    setRedeemLoading(true);
    setRedeemError(null);
    try {
      const res = await fetch("/api/billing/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: redeemCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setRedeemError(data.error || "Kod təsdiqlənmədi.");
      } else {
        onPaidActivated(data.tier, data.activatedAt);
        setRedeemCode("");
        setCheckoutPlan(null);
        onClose();
      }
    } catch {
      setRedeemError("Serverlə əlaqə xətası.");
    } finally {
      setRedeemLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sifira Planlar və Qiymətlər"
    >
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] border border-[#dcd9cf] bg-white p-5 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Bağla"
          className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e6e4dd] bg-[#f2f0ea] text-[#57534e] transition hover:bg-[#eceae3] hover:text-[#111315]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="pr-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/25 bg-[#eef6f1] px-3 py-1 text-[11px] font-semibold text-[#0f5132]">
            <Sparkles className="h-3.5 w-3.5" />
            {TRIAL_DAYS} gün pulsuz sınaq · Kart tələb etmir · 0 reklam
          </div>
          <h2
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            className="mt-3 text-2xl font-bold tracking-tight text-[#111315] sm:text-3xl"
          >
            Bütün statistikaları və avto-funksiyaları aç
          </h2>
          <p className="mt-1.5 text-xs text-[#57534e] sm:text-sm">
            Pulsuz planda 4 borca və 5 abunəliyə qədər reklamsız başla. Tam
            qrafiklər, Avto-Kart və Telegram xatırlatması üçün {TRIAL_DAYS} gün
            pulsuz sına.
          </p>
        </div>

        {/* 3-Day Free Trial Highlight Strip */}
        {!effectivePlan.isPro && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0f5132]/30 bg-gradient-to-r from-[#e8f4ee] via-[#f4f9f6] to-white p-4">
            <div>
              <p className="text-sm font-semibold text-[#111315]">
                {effectivePlan.trialExpired
                  ? `${TRIAL_DAYS} günlük sınaq müddətin bitib`
                  : `Əvvəlcə ${TRIAL_DAYS} gün tam pulsuz sına!`}
              </p>
              <p className="mt-0.5 text-xs text-[#44403c]">
                {effectivePlan.trialExpired
                  ? "Bütün qrafiklər, Avto-Kart, Telegram xatırlatması və PDF hesabat üçün aşağıdan plan seç."
                  : "Kart məlumatı vermədən 14 gün boyunca bütün qrafikləri, Avto-Kart və Telegram xatırlatmasını tam pulsuz yoxla."}
              </p>
            </div>
            {!effectivePlan.trialUsed && (
              <button
                type="button"
                onClick={() => handleChooseFreeOrTrial("trial")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5132] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#0f5132]/15 transition hover:bg-[#0b3d26]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {TRIAL_DAYS} gün pulsuz başla
              </button>
            )}
          </div>
        )}

        {/* 3 Plan Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Free Tier */}
          <div
            className={`flex flex-col justify-between rounded-[22px] border p-5 ${
              effectivePlan.tier === "free"
                ? "border-[#c7c3b8] bg-[#f7f6f2]"
                : "border-[#e6e4dd] bg-white"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#57534e]">
                  Pulsuz
                </span>
                {effectivePlan.tier === "free" && (
                  <span className="rounded-full bg-[#eceae3] px-2 py-0.5 text-[10px] font-semibold text-[#1c1917]">
                    Cari planın
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#111315]">0 ₼</span>
                <span className="text-xs text-[#78716c]">/ həmişə</span>
              </div>
              <p className="mt-1.5 text-xs text-[#57534e]">
                Borclarını siyahılayıb başlamaq üçün əsas plan.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[#44403c]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                  Maks. 4 borc və 5 abunəlik (0 reklam)
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                  Əllə xərc + gündə 3 AI sual (Danla Məni daxil!)
                </li>
                <li className="flex items-center gap-2 text-[#78716c]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#78716c]" />
                  Statistikalar, Avto-Kart, Telegram Bot bağlıdır
                </li>
                <li className="flex items-center gap-2 text-[#78716c]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#78716c]" />
                  Aylıq PDF, Excel və Ailə (2 nəfər) bağlıdır
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleChooseFreeOrTrial("free")}
              disabled={effectivePlan.tier === "free"}
              className="mt-5 w-full rounded-xl border border-[#e6e4dd] bg-[#f2f0ea] py-2.5 text-xs font-semibold text-[#44403c] transition hover:bg-[#eceae3] disabled:cursor-default disabled:opacity-50"
            >
              {effectivePlan.tier === "free"
                ? "Hazırda aktivdir"
                : "Pulsuz plana qayıt"}
            </button>
          </div>

          {/* Monthly Premium — 4.99 AZN */}
          <div
            className={`flex flex-col justify-between rounded-[22px] border p-5 ${
              effectivePlan.tier === "monthly"
                ? "border-[#0f5132] bg-[#e8f4ee] ring-1 ring-[#0f5132]/30"
                : "border-[#0f5132]/35 bg-[#f4f9f6]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0f5132]">
                  Aylıq Premium
                </span>
                {effectivePlan.tier === "monthly" ? (
                  <span className="rounded-full bg-[#dff0e7] px-2 py-0.5 text-[10px] font-bold text-[#0f5132]">
                    Aktivdir
                  </span>
                ) : (
                  <span className="rounded-full bg-[#e8f4ee] px-2 py-0.5 text-[10px] font-semibold text-[#0f5132]">
                    {TRIAL_DAYS} gün pulsuz
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#111315]">
                  {MONTHLY_PRICE_AZN.toFixed(2)} ₼
                </span>
                <span className="text-xs text-[#57534e]">/ ay</span>
              </div>
              <p className="mt-1.5 text-xs text-[#57534e]">
                Bir kofe qiymətinə tam nəzarət və reklamsız təcrübə.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[#1c1917]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                  <strong>0 reklam</strong> + Limitsiz borc &amp; abunəlik
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                  Bütün statistikalar, qrafiklər &amp; Aylıq PDF
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                  Avto-Kart (Apple Pay/SMS/PDF) + Telegram Bot
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                  Alsam Nə Olar?, Danla Məni AI + Ailə (2 nəfər)
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setCheckoutPlan("monthly")}
              disabled={effectivePlan.tier === "monthly"}
              className="mt-5 w-full rounded-xl bg-[#0f5132] py-2.5 text-xs font-bold text-white transition hover:bg-[#0b3d26] disabled:cursor-default disabled:opacity-60"
            >
              {effectivePlan.tier === "monthly"
                ? "Hazırda aktivdir"
                : `Aylıq abunə ol (${MONTHLY_PRICE_AZN.toFixed(2)} ₼)`}
            </button>
          </div>

          {/* Lifetime — 49.99 AZN */}
          <div
            className={`relative flex flex-col justify-between rounded-[22px] border p-5 ${
              effectivePlan.tier === "lifetime"
                ? "border-[#d97706] bg-[#fef8ec] ring-1 ring-amber-400/40"
                : "border-[#d97706]/35 bg-gradient-to-b from-[#fef9ee] to-white"
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#b45309]">
                  <Crown className="h-3.5 w-3.5" />
                  Ömürlük
                </span>
                <span className="rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold text-[#92400e]">
                  {effectivePlan.tier === "lifetime" ? "Aktivdir" : "Ən sərfəli"}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#111315]">
                  {LIFETIME_PRICE_AZN.toFixed(2)} ₼
                </span>
                <span className="text-xs text-[#92400e]">/ birdəfəlik</span>
              </div>
              <p className="mt-1.5 text-xs text-[#57534e]">
                1 dəfə ödə, ömür boyu işlət — aylıq çıxılma yoxdur!
              </p>

              <ul className="mt-4 space-y-2 text-xs text-[#1c1917]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />
                  <strong>Ömürlük 0 reklam</strong>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />
                  Aylıq Premium-dakı bütün statistikalar
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />
                  Gələcəkdəki bütün yeni funksiyalar daxil
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />
                  10 aylıq ödəniş qiymətinə ömürlük istifadə
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setCheckoutPlan("lifetime")}
              disabled={effectivePlan.tier === "lifetime"}
              className="mt-5 w-full rounded-xl bg-[#111315] py-2.5 text-xs font-bold text-white transition hover:bg-[#27272a] disabled:cursor-default disabled:opacity-60"
            >
              {effectivePlan.tier === "lifetime"
                ? "Ömürlük aktivdir"
                : `Ömürlük al (${LIFETIME_PRICE_AZN.toFixed(2)} ₼)`}
            </button>
          </div>
        </div>

        {/* Paid Checkout / Activation Gate (Prevents free self-upgrade!) */}
        {checkoutPlan && (
          <div className="mt-5 rounded-2xl border border-[#0f5132]/30 bg-[#eef6f1] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#111315]">
                  {checkoutPlan === "monthly"
                    ? `Aylıq Premium (${MONTHLY_PRICE_AZN.toFixed(2)} ₼/ay) — Ödəniş & Aktivasiya`
                    : `Ömürlük Pro (${LIFETIME_PRICE_AZN.toFixed(2)} ₼) — Ödəniş & Aktivasiya`}
                </h3>
                <p className="mt-1 text-xs text-[#44403c]">
                  Onlayn kart ödənişi (<strong>Epoint / Payriff</strong>) tezliklə
                  aktivləşəcək. Hazırda ödənişsiz özünü aktiv etmək bağlıdır —
                  aktivasiya yalnız ödəniş təsdiqi və ya rəsmi aktivasiya kodu ilə
                  açılır.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="text-xs font-semibold text-[#57534e] hover:text-[#111315]"
              >
                Bağla
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={checkoutLoading !== null}
                onClick={() => handleCardCheckout("epoint")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f5132] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#0b3d26] disabled:opacity-60"
              >
                <CreditCard className="h-3.5 w-3.5" />
                {checkoutLoading === "epoint"
                  ? "Epoint açılır..."
                  : "Kartla ödə (Epoint · Visa/MC)"}
              </button>
              <button
                type="button"
                disabled={checkoutLoading !== null}
                onClick={() => handleCardCheckout("payriff")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111315] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#27272a] disabled:opacity-60"
              >
                <CreditCard className="h-3.5 w-3.5" />
                {checkoutLoading === "payriff"
                  ? "Payriff açılır..."
                  : "Kartla ödə (Payriff · Visa/MC)"}
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#0f5132]/15 pt-3 sm:grid-cols-2">
              <a
                href={`mailto:kerimhsvv@gmail.com?subject=${encodeURIComponent(
                  checkoutPlan === "monthly"
                    ? "Sifira Aylıq Premium (4.99 AZN) sorğusu"
                    : "Sifira Ömürlük Pro (49.99 AZN) sorğusu"
                )}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dcd9cf] bg-white px-4 py-2.5 text-xs font-semibold text-[#111315] transition hover:bg-[#f7f6f2]"
              >
                <Mail className="h-3.5 w-3.5 text-[#0f5132]" />
                Ödəniş / Erkən Giriş üçün yaz
              </a>

              <form onSubmit={handleRedeem} className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#78716c]" />
                  <input
                    value={redeemCode}
                    onChange={(e) => setRedeemCode(e.target.value)}
                    placeholder="Aktivasiya kodu"
                    className="w-full rounded-xl border border-[#dcd9cf] bg-white py-2.5 pr-3 pl-8 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={redeemLoading || !redeemCode.trim()}
                  className="rounded-xl bg-[#0f5132] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0b3d26] disabled:opacity-50"
                >
                  {redeemLoading ? "..." : "Təsdiqlə"}
                </button>
              </form>
            </div>

            {redeemError && (
              <p className="mt-2 text-xs font-medium text-[#be123c]">
                {redeemError}
              </p>
            )}
          </div>
        )}

        <div className="mt-4 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-4 py-3 text-[11px] leading-relaxed text-[#57534e]">
          <strong className="text-[#111315]">Yenilənmə və ləğv şərtləri:</strong>{" "}
          {TRIAL_DAYS} günlük sınaq kartsızdır və bitdikdə avtomatik pul çıxılmır. Aylıq
          Premium ({MONTHLY_PRICE_AZN.toFixed(2)} ₼/ay) hər 30 gündən bir
          yenilənir və istənilən vaxt 1 kliklə ləğv edilə bilər. Ömürlük Pro (
          {LIFETIME_PRICE_AZN.toFixed(2)} ₼) birdəfəlikdir, təkrar çıxılma
          yoxdur. Bütün ödənişli planlarda{" "}
          <a
            href="/refund"
            target="_blank"
            className="font-semibold text-[#0f5132] hover:underline"
          >
            7 iş günü ərzində tam geri ödəniş
          </a>{" "}
          hüququn var.
        </div>
      </div>
    </div>
  );
}
