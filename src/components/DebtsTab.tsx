"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  Building2,
  Gift,
  History,
  Lock,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { FREE_MAX_DEBTS } from "@/lib/subscriptionPlan";
import { Debt, DebtType, PaymentRecord } from "@/lib/types";
import PersonalLoansSection from "@/components/PersonalLoansSection";
import {
  DEBT_TYPE_LABELS,
  LOCAL_BANKS,
  calculateRefinanceSavings,
  formatAZN,
  getDaysUntilRenewal,
} from "@/lib/finance";

interface DebtsTabProps {
  debts: Debt[];
  paymentHistory: PaymentRecord[];
  onAddDebt: (debt: Omit<Debt, "id">) => void;
  onUpdateDebt: (id: string, debt: Omit<Debt, "id">) => void;
  onDeleteDebt: (id: string) => void;
  onQuickPay: (
    id: string,
    amount: number,
    source?: PaymentRecord["source"]
  ) => void;
  isPro: boolean;
  onOpenPricing: () => void;
  onOpenWhatIf: () => void;
}

const SOURCE_LABELS: Record<PaymentRecord["source"], string> = {
  manual: "Sürətli ödəniş",
  bonus: "Bonus / Əlavə",
  roundup: "Xırda yığım",
  calendar: "Təqvimdən",
};

export default function DebtsTab({
  debts,
  paymentHistory,
  onAddDebt,
  onUpdateDebt,
  onDeleteDebt,
  onQuickPay,
  isPro,
  onOpenPricing,
  onOpenWhatIf,
}: DebtsTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [showAdvancedFields, setShowAdvancedFields] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [bank, setBank] = useState(LOCAL_BANKS[0]);
  const [type, setType] = useState<DebtType>("taksit");
  const [balance, setBalance] = useState("");
  const [apr, setApr] = useState("0");
  const [minPayment, setMinPayment] = useState("");
  const [dueDay, setDueDay] = useState("15");
  const [creditLimit, setCreditLimit] = useState("");
  const [promoEndDate, setPromoEndDate] = useState("");
  const [paidMonths, setPaidMonths] = useState("");
  const [totalMonths, setTotalMonths] = useState("");

  // Search & filter
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // One-off Bonus Payment
  const [bonusDebtId, setBonusDebtId] = useState(debts[0]?.id || "");
  const [bonusAmount, setBonusAmount] = useState("");

  // Refinance Calculator
  const interestDebts = useMemo(
    () => debts.filter((d) => d.apr > 0),
    [debts]
  );
  const [refiDebtId, setRefiDebtId] = useState<string>(
    interestDebts[0]?.id || ""
  );
  const [refiNewApr, setRefiNewApr] = useState<number>(13);

  const selectedRefiDebt =
    interestDebts.find((d) => d.id === refiDebtId) || interestDebts[0] || null;

  const refiResult = useMemo(() => {
    if (!selectedRefiDebt) return null;
    return calculateRefinanceSavings(
      selectedRefiDebt.balance,
      selectedRefiDebt.apr,
      selectedRefiDebt.minPayment,
      refiNewApr
    );
  }, [selectedRefiDebt, refiNewApr]);

  const filteredDebts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return debts.filter((d) => {
      const matchesType = typeFilter === "all" || d.type === typeFilter;
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.bank.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [debts, searchQuery, typeFilter]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setBank(LOCAL_BANKS[0]);
    setType("taksit");
    setBalance("");
    setApr("0");
    setMinPayment("");
    setDueDay("15");
    setCreditLimit("");
    setPromoEndDate("");
    setPaidMonths("");
    setTotalMonths("");
    setShowAdvancedFields(false);
    setShowForm(false);
  };

  const openEditDebt = (d: Debt) => {
    setEditingId(d.id);
    setName(d.name);
    setBank(d.bank);
    setType(d.type);
    setBalance(String(d.balance));
    setApr(String(d.apr));
    setMinPayment(String(d.minPayment));
    setDueDay(String(d.dueDay));
    setCreditLimit(d.creditLimit ? String(d.creditLimit) : "");
    setPromoEndDate(d.promoEndDate || "");
    setPaidMonths(d.paidMonths !== undefined ? String(d.paidMonths) : "");
    setTotalMonths(d.totalMonths !== undefined ? String(d.totalMonths) : "");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bal = parseFloat(balance);
    const rate = parseFloat(apr);
    const minP = parseFloat(minPayment);
    const day = parseInt(dueDay, 10);
    const limitVal = parseFloat(creditLimit);
    const paidM = parseInt(paidMonths, 10);
    const totalM = parseInt(totalMonths, 10);

    if (!name.trim() || !Number.isFinite(bal) || bal <= 0) return;

    const payload: Omit<Debt, "id"> = {
      name: name.trim(),
      bank,
      type,
      balance: bal,
      apr: Number.isFinite(rate) && rate >= 0 ? rate : 0,
      minPayment:
        Number.isFinite(minP) && minP > 0 ? minP : Math.ceil(bal * 0.05),
      dueDay: Number.isFinite(day) && day >= 1 && day <= 28 ? day : 15,
      creditLimit:
        Number.isFinite(limitVal) && limitVal > 0 ? limitVal : undefined,
      promoEndDate: promoEndDate || undefined,
      paidMonths: Number.isFinite(paidM) && paidM >= 0 ? paidM : undefined,
      totalMonths: Number.isFinite(totalM) && totalM > 0 ? totalM : undefined,
    };

    if (editingId) {
      onUpdateDebt(editingId, payload);
    } else {
      onAddDebt(payload);
    }
    resetForm();
  };

  const handleBonusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = bonusDebtId || debts[0]?.id;
    const amt = parseFloat(bonusAmount);
    if (!targetId || !Number.isFinite(amt) || amt <= 0) return;
    onQuickPay(targetId, amt, "bonus");
    setBonusAmount("");
  };

  const expiringPromos = debts
    .filter((d) => d.promoEndDate)
    .map((d) => ({ debt: d, days: getDaysUntilRenewal(d.promoEndDate!) }))
    .filter((x) => x.days <= 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#111315]">Kredit və Taksitlərim</h2>
          <p className="text-xs text-[#57534e]">
            Bank kreditlərini, taksit kartlarını, 0% güzəşt müddətini və ödəniş
            tarixçəni buradan izlə və redaktə et.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#dost-borclari"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dcd9cf] bg-white px-3.5 py-2 text-xs font-semibold text-[#44403c] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
          >
            🤝 Dost / Qohum borcları
          </a>
          <button
            type="button"
            onClick={isPro ? onOpenWhatIf : onOpenPricing}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-3.5 py-2 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
          >
            {isPro ? (
              <Sparkles className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            Alsam nə olar?
          </button>
          <button
            onClick={() => {
              if (!isPro && debts.length >= FREE_MAX_DEBTS && !editingId) {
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
            className="inline-flex items-center gap-2 rounded-full bg-[#0f5132] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b3d26]"
          >
            {!isPro && debts.length >= FREE_MAX_DEBTS ? (
              <Lock className="h-4 w-4" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {!isPro && debts.length >= FREE_MAX_DEBTS
              ? `Limit doldu (${FREE_MAX_DEBTS}/${FREE_MAX_DEBTS}) · Pro aç`
              : "Yeni borc əlavə et"}
          </button>
        </div>
      </div>

      {/* 0% Grace / Promo Expiry Banner */}
      {expiringPromos.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#d97706]/30 bg-[#fef9e7] px-4 py-3 text-xs text-[#78350f]">
          <AlertTriangle className="h-4 w-4 shrink-0 text-[#b45309]" />
          <span>
            <strong>0% Güzəşt müddəti bitir:</strong>{" "}
            {expiringPromos.map((x, idx) => (
              <React.Fragment key={x.debt.id}>
                {idx > 0 ? ", " : ""}
                <strong className="text-[#111315]">{x.debt.name}</strong> (
                {x.days <= 0 ? "bu gün bitir!" : `${x.days} gün qaldı`})
              </React.Fragment>
            ))}{" "}
            — vaxtında ödə ki, yüksək faiz hesablanmasın!
          </span>
        </div>
      )}

      {/* Add / Edit Debt Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] border border-[#0f5132]/30 bg-white p-5"
        >
          <h3 className="mb-4 text-sm font-semibold text-[#0f5132]">
            {editingId
              ? "Borc məlumatlarına düzəliş et"
              : "Yeni kredit və ya taksit əlavə et"}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Borcun adı *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Məs: TamKart Taksit"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">Bank</label>
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              >
                {LOCAL_BANKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">Növü</label>
              <select
                value={type}
                onChange={(e) => {
                  const nextType = e.target.value as DebtType;
                  setType(nextType);
                  if (nextType === "taksit" && apr === "18") setApr("0");
                }}
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              >
                {Object.entries(DEBT_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Nə qədər qalıb (AZN) *
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="1"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                placeholder="1500"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                İllik faiz dərəcəsi (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={apr}
                onChange={(e) => setApr(e.target.value)}
                placeholder="0 (faizsiz taksit üçün)"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Hər ay ödəniş (AZN) *
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="1"
                value={minPayment}
                onChange={(e) => setMinPayment(e.target.value)}
                placeholder="150"
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#57534e]">
                Ayın neçəsi ödənilir? (1–28)
              </label>
              <input
                type="number"
                min="1"
                max="28"
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowAdvancedFields((v) => !v)}
              className="text-xs font-semibold text-[#0f5132] hover:underline"
            >
              {showAdvancedFields
                ? "− Ətraflı seçimləri gizlət"
                : "+ Ətraflı seçimlər (Kart limiti, 0% güzəşt tarixi, Taksit ayları)"}
            </button>
          </div>

          {showAdvancedFields && (
            <div className="mt-3 grid grid-cols-1 gap-4 rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2]/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs text-[#57534e]">
                  Kart limiti (AZN)
                </label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  placeholder="Məs: 2000"
                  className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#57534e]">
                  0% Güzəşt bitmə tarixi
                </label>
                <input
                  type="date"
                  value={promoEndDate}
                  onChange={(e) => setPromoEndDate(e.target.value)}
                  className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#57534e]">
                  Taksit: Ödənilib (ay)
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={paidMonths}
                  onChange={(e) => setPaidMonths(e.target.value)}
                  placeholder="Məs: 4"
                  className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#57534e]">
                  Taksit: Cəmi müddət (ay)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={totalMonths}
                  onChange={(e) => setTotalMonths(e.target.value)}
                  placeholder="Məs: 12"
                  className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
                />
              </div>
            </div>
          )}

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[#e6e4dd] px-4 py-2 text-xs font-medium text-[#44403c] hover:bg-white/5"
            >
              Ləğv et
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0f5132] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0b3d26]"
            >
              {editingId ? "Dəyişikliyi yadda saxla" : "Yadda saxla"}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Strip */}
      {debts.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#78716c]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Borc və ya bank axtar..."
              className="w-full rounded-full border border-[#e6e4dd] bg-white py-2 pr-4 pl-9 text-xs text-[#111315] placeholder:text-[#78716c] outline-none focus:border-[#0f5132]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTypeFilter("all")}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                typeFilter === "all"
                  ? "bg-[#0f5132] text-white"
                  : "border border-[#e6e4dd] bg-white text-[#44403c] hover:text-[#111315]"
              }`}
            >
              Hamısı ({debts.length})
            </button>
            {Object.entries(DEBT_TYPE_LABELS).map(([k, label]) => {
              const count = debts.filter((d) => d.type === k).length;
              if (count === 0) return null;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTypeFilter(k)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    typeFilter === k
                      ? "bg-[#0f5132] text-white"
                      : "border border-[#e6e4dd] bg-white text-[#44403c] hover:text-[#111315]"
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Debts Grid */}
      {filteredDebts.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[#dcd9cf] bg-white/60 p-10 text-center">
          <img
            src="/icons/3d/card.png"
            alt=""
            aria-hidden="true"
            width={64}
            height={64}
            className="mx-auto h-16 w-16 select-none object-contain pointer-events-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)]"
          />
          <p className="mt-4 text-base font-semibold text-[#111315]">
            {debts.length === 0
              ? "Hazırda aktiv borcunuz yoxdur!"
              : "Axtarışa uyğun borc tapılmadı"}
          </p>
          <p className="mt-1 text-xs text-[#57534e]">
            {debts.length === 0
              ? "Öz kredit və taksitlərinizi izləmək üçün yuxarıdakı düymədən əlavə edin."
              : "Axtarış sözünü və ya filtri dəyişin."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredDebts.map((d) => {
            const utilization =
              d.creditLimit && d.creditLimit > 0
                ? Math.min(100, Math.round((d.balance / d.creditLimit) * 100))
                : null;
            const promoDays = d.promoEndDate
              ? getDaysUntilRenewal(d.promoEndDate)
              : null;
            const isHybridCard =
              d.type === "taksit" &&
              /Kapital Bank|ABB|LeoBank|Unibank/i.test(d.bank);
            const remainingTaksit =
              d.totalMonths && d.totalMonths > 0
                ? Math.max(0, d.totalMonths - (d.paidMonths ?? 0))
                : null;

            return (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-[24px] border border-[#e6e4dd] bg-white p-5 transition hover:border-[#c7c3b8]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-[#0f5132]" />
                        <span className="text-xs font-medium text-[#57534e]">
                          {d.bank} · {DEBT_TYPE_LABELS[d.type]}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-[#111315]">
                        {d.name}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        d.apr === 0
                          ? "bg-[#e8f4ee] text-[#0f5132]"
                          : d.apr >= 20
                          ? "bg-[#ffe4e6] text-[#be123c]"
                          : "bg-[#fef3c7] text-[#b45309]"
                      }`}
                    >
                      {d.apr === 0 ? "0% Faizsiz" : `${d.apr}% illik`}
                    </span>
                  </div>

                  {promoDays !== null && promoDays <= 14 && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-semibold text-[#b45309]">
                      <AlertTriangle className="h-3 w-3" />
                      0% güzəşt müddətinə{" "}
                      {promoDays <= 0
                        ? "bu gün son!"
                        : `${promoDays} gün qaldı`}
                    </div>
                  )}

                  {remainingTaksit !== null && d.totalMonths && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/20 bg-[#eef6f1] px-2.5 py-1 text-[11px] font-semibold text-[#0f5132]">
                      📅 {d.totalMonths} aydan {d.paidMonths ?? 0}-ü ödənilib ·{" "}
                      {remainingTaksit} ay qalıb
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#f7f6f2] p-3">
                    <div>
                      <div className="text-[11px] text-[#78716c]">
                        Nə qədər qalıb
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[#111315]">
                        {formatAZN(d.balance)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#78716c]">
                        Aylıq ödəniş
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-[#1c1917]">
                        {formatAZN(d.minPayment)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#78716c]">
                        Ödəniş tarixi
                      </div>
                      <div className="mt-0.5 text-sm font-semibold text-[#1c1917]">
                        Ayın {d.dueDay}-i
                      </div>
                    </div>
                  </div>

                  {utilization !== null && d.creditLimit && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#57534e]">
                          Kart limiti ({formatAZN(d.creditLimit)})
                        </span>
                        <span
                          className={`font-semibold ${
                            utilization >= 70
                              ? "text-[#be123c]"
                              : utilization >= 40
                              ? "text-[#b45309]"
                              : "text-[#0f5132]"
                          }`}
                        >
                          {utilization}% istifadə olunub
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#eceae3]">
                        <div
                          className={`h-full rounded-full ${
                            utilization >= 70
                              ? "bg-rose-500"
                              : utilization >= 40
                              ? "bg-amber-400"
                              : "bg-[#0f5132]"
                          }`}
                          style={{ width: `${utilization}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {isHybridCard && (
                    <p className="mt-2.5 rounded-lg border border-[#e6e4dd] bg-[#f7f6f2] px-2.5 py-1.5 text-[11px] text-[#57534e]">
                      💡 <strong className="text-[#111315]">Hibrid kart ipucu:</strong>{" "}
                      Nağdsız ödə (17.5% ƏDV Geri Al) · Kredit limitindən nağd
                      çıxarma / P2P etmə (komissiya + dərhal faiz işləyir).
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() =>
                        onQuickPay(
                          d.id,
                          Math.min(d.balance, d.minPayment),
                          "manual"
                        )
                      }
                      className="rounded-full bg-[#0f5132] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
                    >
                      Bu ayı ödə ({formatAZN(Math.min(d.balance, d.minPayment))})
                    </button>
                    <button
                      onClick={() =>
                        onQuickPay(d.id, Math.min(d.balance, 50), "manual")
                      }
                      className="rounded-full border border-[#0f5132]/35 bg-[#eef6f1] px-3 py-1.5 text-xs font-medium text-[#0f5132] transition hover:bg-[#dff0e7]"
                    >
                      +50 ₼
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditDebt(d)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-[#44403c] transition hover:bg-[#eceae3] hover:text-[#111315]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Düzəliş et
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDebt(d.id)}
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

      {/* One-off Bonus Payment + Refinance Calculator Row */}
      {debts.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Bonus Payment */}
          <form
            onSubmit={handleBonusSubmit}
            className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#0f5132]/20 bg-[#f3f9f6] p-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f4ee] text-[#0f5132]">
                <Gift className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111315]">
                  Əlinə Əlavə Pul Gəldi? (Bonus / Mükafat)
                </h3>
                <p className="mt-0.5 text-xs text-[#57534e]">
                  Birdəfəlik əlavə ödəniş et, seçdiyin borcdan dərhal çıxılsın.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={bonusDebtId || debts[0]?.id || ""}
                onChange={(e) => setBonusDebtId(e.target.value)}
                className="flex-1 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
              >
                {debts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({formatAZN(d.balance)})
                  </option>
                ))}
              </select>
              <input
                required
                type="number"
                step="1"
                min="1"
                value={bonusAmount}
                onChange={(e) => setBonusAmount(e.target.value)}
                placeholder="Məbləğ (₼)"
                className="w-28 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#0f5132] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
              >
                Borcdan çıx
              </button>
            </div>
          </form>

          {/* Refinance ("Daha ucuz kreditə keçsəm?") Calculator */}
          {selectedRefiDebt && refiResult && (
            <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#e6e4dd] bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
                    <ArrowRightLeft className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111315]">
                      Daha Ucuz Kreditə Keçsəm Nə Qədər Udaram?
                    </h3>
                    <p className="mt-0.5 text-xs text-[#57534e]">
                      Baha faizli kreditini başqa bankla əvəzləmə hesabı
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select
                  value={selectedRefiDebt.id}
                  onChange={(e) => setRefiDebtId(e.target.value)}
                  className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
                >
                  {interestDebts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.apr}%)
                    </option>
                  ))}
                </select>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs">
                  <span className="text-[#57534e]">Yeni faiz:</span>
                  <input
                    type="range"
                    min={8}
                    max={Math.max(9, Math.floor(selectedRefiDebt.apr) - 1)}
                    step={0.5}
                    value={Math.min(refiNewApr, selectedRefiDebt.apr)}
                    onChange={(e) => setRefiNewApr(Number(e.target.value))}
                    className="w-20 accent-[#0f5132]"
                  />
                  <span className="font-bold text-[#0f5132]">
                    {Math.min(refiNewApr, selectedRefiDebt.apr)}%
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f7f6f2] px-3.5 py-2.5 text-xs">
                <span className="text-[#57534e]">
                  {selectedRefiDebt.apr}% →{" "}
                  <strong className="text-[#111315]">
                    {Math.min(refiNewApr, selectedRefiDebt.apr)}%
                  </strong>{" "}
                  keçsən:
                </span>
                <span className="font-bold text-[#0f5132]">
                  +{formatAZN(refiResult.interestSaved)} qazanc ·{" "}
                  {refiResult.monthsSaved} ay tez bitir
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dost / Qohum Borcu (2-way Personal Loans Tracker) */}
      <PersonalLoansSection />

      {/* Payment History Log */}
      <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#0f5132]" />
            <h3 className="text-sm font-bold text-[#111315]">
              Son Ödəniş Tarixçən ({paymentHistory.length})
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#0f5132]">
            Cəmi ödənilib:{" "}
            {formatAZN(paymentHistory.reduce((s, p) => s + p.amount, 0))}
          </span>
        </div>

        {paymentHistory.length === 0 ? (
          <p className="text-xs text-[#78716c]">
            Hələlik qeydə alınmış ödəniş yoxdur. Sürətli ödəniş, Bonus və ya
            Təqvimdən ödəniş etdikdə burada görünəcək.
          </p>
        ) : (
          <div className="divide-y divide-[#eceae3]">
            {paymentHistory.slice(0, 8).map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[#78716c]">{p.date}</span>
                  <span className="font-semibold text-[#111315]">{p.debtName}</span>
                  <span className="rounded-full bg-[#f2f0ea] px-2 py-0.5 text-[10px] text-[#44403c]">
                    {SOURCE_LABELS[p.source]}
                  </span>
                </div>
                <span className="font-bold text-[#0f5132]">
                  -{formatAZN(p.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
