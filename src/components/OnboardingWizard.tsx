"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles, X } from "lucide-react";
import { Debt } from "@/lib/types";
import { LOCAL_BANKS, formatAZN } from "@/lib/finance";

interface OnboardingWizardProps {
  open: boolean;
  onClose: () => void;
  onOpenTrailer?: () => void;
  onComplete: (income: number, firstDebt: Omit<Debt, "id"> | null) => void;
}

export default function OnboardingWizard({
  open,
  onClose,
  onOpenTrailer,
  onComplete,
}: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [income, setIncome] = useState("1300");
  const [debtName, setDebtName] = useState("");
  const [bank, setBank] = useState(LOCAL_BANKS[0]);
  const [balance, setBalance] = useState("");
  const [apr, setApr] = useState("0");
  const [minPay, setMinPay] = useState("");
  const [totalMonths, setTotalMonths] = useState("12");

  if (!open) return null;

  const parsedIncome = Math.max(0, parseFloat(income) || 0);

  const handleFinish = (skipDebt = false) => {
    const bal = parseFloat(balance) || 0;
    const months = Math.max(1, parseInt(totalMonths, 10) || 12);
    const min =
      parseFloat(minPay) ||
      (bal > 0 ? Math.max(20, Math.ceil(bal / months)) : 0);
    const firstDebt: Omit<Debt, "id"> | null =
      !skipDebt && debtName.trim() && bal > 0
        ? {
            name: debtName.trim(),
            bank,
            type: parseFloat(apr) === 0 ? "taksit" : "istehlak",
            balance: bal,
            apr: Math.max(0, parseFloat(apr) || 0),
            minPayment: min,
            dueDay: 15,
            ...(parseFloat(apr) === 0
              ? { paidMonths: 0, totalMonths: months }
              : {}),
          }
        : null;

    onComplete(parsedIncome || 1300, firstDebt);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sifira 30 Saniyəlik Başlanğıc"
    >
      <div className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[24px] border border-[#dcd9cf] bg-white p-5 text-[#111315] shadow-2xl sm:rounded-[28px] sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Keç"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e4dd] bg-[#f7f6f2] text-[#57534e]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#eef6f1] px-3 py-1 text-[11px] font-semibold text-[#0f5132]">
          <Sparkles className="h-3.5 w-3.5" />
          30 saniyəlik başlanğıc · Addım {step} / 2
        </div>

        {step === 1 ? (
          <div className="mt-4 space-y-4">
            <h2 className="text-xl font-bold">Aylıq gəlirin nə qədərdir?</h2>
            <p className="text-xs text-[#57534e]">
              Bu rəqəmə görə &ldquo;Bu gün rahat xərcləyə bilərsən&rdquo;
              limitini avtomatik hesablayacağıq.
            </p>
            <div className="flex items-center gap-2 rounded-2xl border border-[#dcd9cf] bg-[#f7f6f2] px-4 py-3">
              <input
                type="number"
                min={0}
                step={50}
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="w-full bg-transparent text-2xl font-extrabold text-[#111315] outline-none"
              />
              <span className="text-lg font-bold text-[#0f5132]">₼ / ay</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[450, 800, 1300, 2000, 3000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setIncome(String(val))}
                  className="rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-1 text-xs font-semibold text-[#44403c] hover:border-[#0f5132]/40"
                >
                  {formatAZN(val)}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleFinish(true)}
              className="w-full rounded-xl border border-[#0f5132]/25 bg-[#eef6f1] px-3.5 py-2.5 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
            >
              🎉 Borcum yoxdur — sadəcə büdcə və yığım üçün başla
            </button>
            {onOpenTrailer && (
              <button
                type="button"
                onClick={onOpenTrailer}
                className="w-full rounded-xl border border-[#e6e4dd] bg-white px-3.5 py-2 text-xs font-semibold text-[#44403c] transition hover:border-[#0f5132]/35 hover:text-[#0f5132]"
              >
                ▶ Əvvəlcə 30 saniyəlik izah treylerinə bax
              </button>
            )}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-[#78716c] hover:text-[#111315]"
              >
                Demo ilə bax →
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0b3d26]"
              >
                Borcumu yazım
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3.5">
            <h2 className="text-xl font-bold">İlk kredit və ya taksitini yaz</h2>
            <p className="text-xs text-[#57534e]">
              Hazır şablon seç və ya adını yaz — Sifira aylıq ödənişi özü
              hesablasın.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Birbank 0%", name: "Birbank Taksit", bank: "Kapital Bank", apr: "0" },
                { label: "TamKart 0%", name: "TamKart Taksit", bank: "ABB", apr: "0" },
                { label: "ABB Kredit", name: "ABB Nağd Kredit", bank: "ABB", apr: "18" },
                { label: "LeoBank", name: "LeoBank Kredit", bank: "LeoBank", apr: "24" },
              ].map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setDebtName(tpl.name);
                    setBank(tpl.bank);
                    setApr(tpl.apr);
                  }}
                  className="rounded-full border border-[#dcd9cf] bg-[#f7f6f2] px-2.5 py-1 text-[11px] font-semibold text-[#111315] hover:border-[#0f5132]/40 hover:bg-[#eef6f1]"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <input
              value={debtName}
              onChange={(e) => setDebtName(e.target.value)}
              placeholder="Məs: Birbank Taksit / İstehlak Krediti"
              className="w-full rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3.5 py-2.5 text-sm outline-none focus:border-[#0f5132]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3 py-2.5 text-xs outline-none focus:border-[#0f5132]"
              >
                {LOCAL_BANKS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={balance}
                onChange={(e) => {
                  const nextBal = e.target.value;
                  setBalance(nextBal);
                  const bNum = parseFloat(nextBal);
                  const mNum = Math.max(1, parseInt(totalMonths, 10) || 12);
                  if (Number.isFinite(bNum) && bNum > 0 && parseFloat(apr) === 0) {
                    setMinPay(String(Math.ceil(bNum / mNum)));
                  }
                }}
                placeholder="Qalıq borc (₼)"
                className="rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3 py-2.5 text-xs outline-none focus:border-[#0f5132]"
              />
              <input
                type="number"
                min={0}
                step={0.5}
                value={apr}
                onChange={(e) => setApr(e.target.value)}
                placeholder="İllik faiz (0 = faizsiz)"
                className="rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3 py-2.5 text-xs outline-none focus:border-[#0f5132]"
              />
              <input
                type="number"
                min={1}
                value={minPay}
                onChange={(e) => setMinPay(e.target.value)}
                placeholder="Aylıq ödəniş (₼)"
                className="rounded-xl border border-[#dcd9cf] bg-[#f7f6f2] px-3 py-2.5 text-xs outline-none focus:border-[#0f5132]"
              />
            </div>
            {parseFloat(apr) === 0 && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f7f6f2] px-3 py-2 text-xs">
                <span className="text-[#57534e]">Neçə aylıq taksitdir?</span>
                <div className="flex gap-1.5">
                  {["3", "6", "12", "18"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setTotalMonths(m);
                        const bNum = parseFloat(balance);
                        if (Number.isFinite(bNum) && bNum > 0) {
                          setMinPay(String(Math.ceil(bNum / Number(m))));
                        }
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        totalMonths === m
                          ? "bg-[#0f5132] text-white"
                          : "border border-[#dcd9cf] bg-white text-[#44403c]"
                      }`}
                    >
                      {m} ay
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => handleFinish(true)}
                className="text-xs font-medium text-[#78716c] hover:text-[#111315]"
              >
                Borcsuz davam et
              </button>
              <button
                type="button"
                onClick={() => handleFinish(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0b3d26]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Planımı hesabla
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
