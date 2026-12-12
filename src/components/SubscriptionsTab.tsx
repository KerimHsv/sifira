"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BellRing,
  Calendar,
  CheckCircle2,
  Lock,
  PauseCircle,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  BillingCycle,
  CurrencyCode,
  Subscription,
} from "@/lib/types";
import {
  CURRENCY_TO_AZN,
  POPULAR_SUBSCRIPTION_PRESETS,
  SUBSCRIPTION_CATEGORIES,
  SubscriptionPreset,
  convertToAZN,
  formatAZN,
  formatOriginalPrice,
  getDaysUntilRenewal,
  getSubscriptionMonthlyAZN,
  getSubscriptionYearlyAZN,
} from "@/lib/finance";
import { FREE_MAX_SUBS } from "@/lib/subscriptionPlan";

interface SubscriptionsTabProps {
  subscriptions: Subscription[];
  onAddSubscription: (sub: Omit<Subscription, "id">) => void;
  onUpdateSubscription: (id: string, sub: Omit<Subscription, "id">) => void;
  onToggleRedirect: (id: string) => void;
  onDeleteSubscription: (id: string) => void;
  isPro: boolean;
  onOpenPricing: () => void;
}

function defaultNextDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
}

export default function SubscriptionsTab({
  subscriptions,
  onAddSubscription,
  onUpdateSubscription,
  onToggleRedirect,
  onDeleteSubscription,
  isPro,
  onOpenPricing,
}: SubscriptionsTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingStatus, setEditingStatus] = useState<Subscription["status"]>("active");
  const [name, setName] = useState("");
  const [planName, setPlanName] = useState("Standart");
  const [category, setCategory] = useState(SUBSCRIPTION_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("AZN");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [nextBillingDate, setNextBillingDate] = useState(defaultNextDate());

  const stats = useMemo(() => {
    const active = subscriptions.filter((s) => s.status === "active");
    const redirected = subscriptions.filter(
      (s) => s.status === "redirected_to_debt"
    );

    const monthlyActiveAZN = active.reduce(
      (sum, s) => sum + getSubscriptionMonthlyAZN(s),
      0
    );
    const yearlyActiveAZN = active.reduce(
      (sum, s) => sum + getSubscriptionYearlyAZN(s),
      0
    );
    const monthlyRedirectedAZN = redirected.reduce(
      (sum, s) => sum + getSubscriptionMonthlyAZN(s),
      0
    );
    const upcomingSoon = active
      .map((s) => ({ sub: s, days: getDaysUntilRenewal(s.nextBillingDate) }))
      .filter((item) => item.days <= 5)
      .sort((a, b) => a.days - b.days);

    return {
      activeCount: active.length,
      redirectedCount: redirected.length,
      monthlyActiveAZN,
      yearlyActiveAZN,
      monthlyRedirectedAZN,
      upcomingSoon,
    };
  }, [subscriptions]);

  const sortedSubs = useMemo(() => {
    return [...subscriptions].sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "active" ? -1 : 1;
      }
      return (
        getDaysUntilRenewal(a.nextBillingDate) -
        getDaysUntilRenewal(b.nextBillingDate)
      );
    });
  }, [subscriptions]);

  const applyPreset = (preset: SubscriptionPreset) => {
    setName(preset.name);
    setPlanName(preset.planName);
    setCategory(preset.category);
    setPrice(String(preset.price));
    setCurrency(preset.currency);
    setBillingCycle(preset.billingCycle);
    setShowForm(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setEditingStatus("active");
    setName("");
    setPlanName("Standart");
    setCategory(SUBSCRIPTION_CATEGORIES[0]);
    setPrice("");
    setCurrency("AZN");
    setBillingCycle("monthly");
    setNextBillingDate(defaultNextDate());
    setShowForm(false);
  };

  const openEditSub = (sub: Subscription) => {
    setEditingId(sub.id);
    setEditingStatus(sub.status);
    setName(sub.name);
    setPlanName(sub.planName);
    setCategory(sub.category);
    setPrice(String(sub.price));
    setCurrency(sub.currency);
    setBillingCycle(sub.billingCycle);
    setNextBillingDate(sub.nextBillingDate);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseFloat(price.replace(",", "."));
    if (!name.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0)
      return;

    const payload: Omit<Subscription, "id"> = {
      name: name.trim(),
      planName: planName.trim() || "Standart",
      category,
      price: Number(numericPrice.toFixed(2)),
      currency,
      billingCycle,
      nextBillingDate: nextBillingDate || defaultNextDate(),
      status: editingId ? editingStatus : "active",
    };

    if (editingId) {
      onUpdateSubscription(editingId, payload);
    } else {
      onAddSubscription(payload);
    }

    resetForm();
  };

  const previewAZN = useMemo(() => {
    const p = parseFloat(price.replace(",", "."));
    if (!Number.isFinite(p) || p <= 0) return 0;
    return convertToAZN(p, currency);
  }, [price, currency]);

  const renderCountdownBadge = (dateStr: string) => {
    const days = getDaysUntilRenewal(dateStr);
    if (days < 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-[#be123c]">
          <AlertTriangle className="h-3 w-3" />
          Vaxtı keçib ({Math.abs(days)} gün)
        </span>
      );
    }
    if (days === 0) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-[#be123c]">
          <BellRing className="h-3 w-3" />
          Bu gün yenilənir!
        </span>
      );
    }
    if (days <= 5) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-semibold text-[#b45309]">
          <BellRing className="h-3 w-3" />
          {days} gün qaldı!
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#eceae3] px-2.5 py-1 text-[11px] font-medium text-[#44403c]">
        <Calendar className="h-3 w-3 text-[#57534e]" />
        {days} gün qaldı
      </span>
    );
  };

  const nonUtilityCount = useMemo(
    () => subscriptions.filter((s) => s.category !== "Kommunal & Ev").length,
    [subscriptions]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#111315]">
            Kommunal və Abunəliklərim
          </h2>
          <p className="text-xs text-[#57534e]">
            Azərişıq, Azəriqaz, MTK, kirayə, Netflix, Spotify və mobil tariflər —
            hamısı bir yerdə. Kommunallar limitdən kənardır (pulsuz).
          </p>
        </div>
        <button
          onClick={() => {
            if (!isPro && nonUtilityCount >= FREE_MAX_SUBS && !editingId) {
              onOpenPricing();
              return;
            }
            if (showForm && !editingId) {
              setShowForm(false);
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f5132] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3d26]"
        >
          {!isPro && nonUtilityCount >= FREE_MAX_SUBS ? (
            <Lock className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {!isPro && nonUtilityCount >= FREE_MAX_SUBS
            ? `Proqram limiti doldu (${FREE_MAX_SUBS}/${FREE_MAX_SUBS}) · Pro aç`
            : "Yeni kommunal / abunəlik"}
        </button>
      </div>

      {/* Upcoming Renewal Alert Banner */}
      {stats.upcomingSoon.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#d97706]/30 bg-[#fef9e7] px-4 py-3 text-xs text-[#78350f]">
          <BellRing className="h-4 w-4 shrink-0 text-[#b45309]" />
          <span>
            <strong>Yaxınlaşan yenilənmə:</strong>{" "}
            {stats.upcomingSoon.map((u, idx) => (
              <React.Fragment key={u.sub.id}>
                {idx > 0 ? ", " : ""}
                <strong className="text-[#111315]">{u.sub.name}</strong> (
                {u.days <= 0 ? "bu gün" : `${u.days} gün qaldı`} —{" "}
                {formatAZN(convertToAZN(u.sub.price, u.sub.currency))})
              </React.Fragment>
            ))}
            . İstifadə etmirsinizsə, yenilənmədən əvvəl dayandırın!
          </span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="text-xs font-semibold text-[#44403c]">
            Aylıq Abunəlik Xərcin
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111315]">
            {formatAZN(stats.monthlyActiveAZN)}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            {stats.activeCount} aktiv proqram / tarif
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="text-xs font-semibold text-[#44403c]">
            1 İlə Nə Qədər Gedir?
          </div>
          <p className="mt-2 text-2xl font-bold text-[#be123c]">
            {formatAZN(stats.yearlyActiveAZN)}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            Dollar və avro avtomatik AZN-ə çevrilir
          </p>
        </div>

        <div className="rounded-[24px] border border-[#0f5132]/25 bg-[#eef6f1] p-5">
          <div className="flex items-center justify-between text-[#0f5132]">
            <span className="text-xs font-semibold text-[#14532d]">
              Dayandırdıqların (Qənaət)
            </span>
            <Sparkles className="h-4 w-4 text-[#0f5132]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0f5132]">
            +{formatAZN(stats.monthlyRedirectedAZN)}
            <span className="text-xs font-normal text-[#0f5132]/80">/ay</span>
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            {stats.redirectedCount} abunəlik dayandırılıb
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="text-xs font-semibold text-[#44403c]">
            Tezliklə Pul Çıxılacaq
          </div>
          <p className="mt-2 text-2xl font-bold text-[#b45309]">
            {stats.upcomingSoon.length} ədəd
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            {stats.upcomingSoon.length > 0
              ? `Yaxın 5 gündə ${formatAZN(
                  stats.upcomingSoon.reduce(
                    (s, u) => s + convertToAZN(u.sub.price, u.sub.currency),
                    0
                  )
                )} çıxılacaq`
              : "Yaxın 5 gündə ödəniş yoxdur"}
          </p>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#0f5132]/25 bg-white p-5"
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#0f5132]">
              {editingId ? "Abunəliyə düzəliş et" : "Yeni abunəlik əlavə et"}
            </h3>
            <p className="mt-1 text-xs text-[#57534e]">
              Sürətli doldurmaq üçün populyar xidmətlərdən seçin və ya özünüz
              yazın:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {POPULAR_SUBSCRIPTION_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-full border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-1 text-xs text-[#44403c] transition hover:border-[#0f5132] hover:text-[#0f5132]"
                >
                  + {p.name} ({formatOriginalPrice(p.price, p.currency)})
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Proqram / Xidmət adı *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Məs: Netflix, Spotify, ChatGPT"
                className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Plan adı
              </label>
              <input
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="Məs: Plus, Ailə, Standart, 200 GB"
                className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Kateqoriya
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              >
                {SUBSCRIPTION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Qiymət və Valyuta *
              </label>
              <div className="flex gap-2">
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0.1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="9.99"
                  className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="w-24 shrink-0 rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-2.5 py-2 text-sm font-semibold text-[#111315] outline-none focus:border-[#0f5132]"
                >
                  <option value="AZN">AZN ₼</option>
                  <option value="USD">USD $</option>
                  <option value="EUR">EUR €</option>
                </select>
              </div>
              {currency !== "AZN" && previewAZN > 0 && (
                <p className="mt-1 text-[11px] text-[#0f5132]">
                  ≈ {formatAZN(previewAZN)} (məzənnə: 1 {currency} ={" "}
                  {CURRENCY_TO_AZN[currency]} ₼)
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Ödəniş dövrü
              </label>
              <select
                value={billingCycle}
                onChange={(e) =>
                  setBillingCycle(e.target.value as BillingCycle)
                }
                className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              >
                <option value="monthly">Aylıq</option>
                <option value="yearly">İllik</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Növbəti ödəniş tarixi *
              </label>
              <input
                required
                type="date"
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[#d6d3c9] px-4 py-2 text-xs font-medium text-[#44403c] hover:bg-[#eceae3]"
            >
              Ləğv et
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0f5132] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0b3d26]"
            >
              {editingId ? "Dəyişikliyi yadda saxla" : "Yadda saxla"}
            </button>
          </div>
        </form>
      )}

      {/* Subscriptions Grid */}
      {sortedSubs.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[#dcd9cf] bg-white/60 p-10 text-center">
          <img
            src="/icons/3d/bell.png"
            alt=""
            aria-hidden="true"
            width={64}
            height={64}
            className="mx-auto h-16 w-16 select-none object-contain pointer-events-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)]"
          />
          <p className="mt-4 text-base font-semibold text-[#111315]">
            Hələlik qeyd edilmiş abunəliyiniz yoxdur
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            Netflix, Spotify, ChatGPT, mobil tarif və digər abunəliklərinizi
            əlavə edərək aylıq nə qədər xərclədiyinizi görün.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sortedSubs.map((sub) => {
            const monthlyAZN = getSubscriptionMonthlyAZN(sub);
            const yearlyAZN = getSubscriptionYearlyAZN(sub);
            const isRedirected = sub.status === "redirected_to_debt";

            return (
              <div
                key={sub.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  isRedirected
                    ? "border-[#0f5132]/35 bg-[#f3f9f6]"
                    : "border-[#e6e4dd] bg-white hover:border-[#d6d3c9]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#111315]">
                          {sub.name}
                        </h3>
                        <span className="rounded-md bg-[#eceae3] px-2 py-0.5 text-[11px] font-medium text-[#44403c]">
                          {sub.planName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#57534e]">
                        {sub.category} ·{" "}
                        {sub.billingCycle === "monthly" ? "Aylıq" : "İllik"}{" "}
                        plan
                      </p>
                    </div>

                    {isRedirected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#dff0e7] px-2.5 py-1 text-[11px] font-semibold text-[#0f5132]">
                        <CheckCircle2 className="h-3 w-3" />
                        {sub.category === "Kommunal & Ev"
                          ? "Bu ay ödənilib"
                          : "Dayandırılıb"}
                      </span>
                    ) : (
                      renderCountdownBadge(sub.nextBillingDate)
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#f2f0ea] p-3">
                    <div>
                      <div className="text-[11px] text-[#78716c]">
                        Plan qiyməti
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[#111315]">
                        {formatOriginalPrice(sub.price, sub.currency)}
                      </div>
                      <div className="text-[10px] text-[#78716c]">
                        {sub.billingCycle === "monthly" ? "/ ay" : "/ il"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#78716c]">
                        AZN (aylıq)
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[#0f5132]">
                        {formatAZN(monthlyAZN)}
                      </div>
                      <div className="text-[10px] text-[#78716c]">
                        ildə {formatAZN(yearlyAZN)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#78716c]">
                        Yenilənmə
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[#1c1917]">
                        {sub.nextBillingDate}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  {isRedirected ? (
                    <button
                      onClick={() => onToggleRedirect(sub.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6d3c9] bg-white px-3 py-1.5 text-xs font-medium text-[#44403c] transition hover:bg-[#eceae3]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {sub.category === "Kommunal & Ev"
                        ? "Geri qaytar"
                        : "Yenidən aktiv et"}
                    </button>
                  ) : sub.category === "Kommunal & Ev" ? (
                    <button
                      onClick={() => onToggleRedirect(sub.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0f5132]/30 bg-[#eef6f1] px-3.5 py-1.5 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Bu ay ödənildi
                    </button>
                  ) : (
                    <button
                      onClick={() => onToggleRedirect(sub.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#d97706]/35 bg-[#fef9e7] px-3.5 py-1.5 text-xs font-semibold text-[#b45309] transition hover:bg-[#fef3c7]"
                    >
                      <PauseCircle className="h-3.5 w-3.5" />
                      Dayandır
                    </button>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditSub(sub)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#44403c] transition hover:bg-[#eceae3] hover:text-[#111315]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Düzəliş et
                    </button>
                    <button
                      onClick={() => onDeleteSubscription(sub.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#57534e] transition hover:bg-[#fff1f2] hover:text-[#be123c]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Sil
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
