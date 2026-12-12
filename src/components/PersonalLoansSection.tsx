"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, HandCoins, Plus, Trash2, Users } from "lucide-react";
import { formatAZN } from "@/lib/finance";

interface PersonalLoan {
  id: string;
  direction: "borrowed" | "lent";
  personName: string;
  amount: number;
  note: string;
  dueLabel: string;
  settled?: boolean;
}

const STORAGE_KEY = "sifira_personal_loans_v1";

const INITIAL_LOANS: PersonalLoan[] = [];

export default function PersonalLoansSection() {
  const [loans, setLoans] = useState<PersonalLoan[]>(INITIAL_LOANS);
  const [showForm, setShowForm] = useState(false);
  const [direction, setDirection] = useState<"borrowed" | "lent">("borrowed");
  const [personName, setPersonName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueLabel, setDueLabel] = useState("Növbəti maaşda");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLoans(parsed);
      }
    } catch {
      // Ignore
    }
  }, []);

  const persist = (next: PersonalLoan[]) => {
    setLoans(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount.replace(",", "."));
    if (!personName.trim() || !Number.isFinite(val) || val <= 0) return;

    const item: PersonalLoan = {
      id: `pl-${Date.now()}`,
      direction,
      personName: personName.trim(),
      amount: Number(val.toFixed(2)),
      note: direction === "borrowed" ? "Qaytarılacaq" : "Alacağım",
      dueLabel: dueLabel.trim() || "Növbəti maaşda",
    };
    persist([item, ...loans]);
    setPersonName("");
    setAmount("");
    setShowForm(false);
  };

  const handleCopyReminder = (loan: PersonalLoan) => {
    const text =
      loan.direction === "lent"
        ? `Salam ${loan.personName.split(" ")[0]}, necəsən? Sadəcə maaşdan sonra ${formatAZN(loan.amount)} məsələsini yadına salım dedim, imkan olanda atarsan, sağ ol!`
        : `Salam ${loan.personName.split(" ")[0]}, sənə olan ${formatAZN(loan.amount)} borcum yadımdadır (${loan.dueLabel}), inşallah vaxtında qaytaracam!`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(loan.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const totalBorrowed = loans
    .filter((l) => l.direction === "borrowed" && !l.settled)
    .reduce((s, l) => s + l.amount, 0);
  const totalLent = loans
    .filter((l) => l.direction === "lent" && !l.settled)
    .reduce((s, l) => s + l.amount, 0);

  return (
    <section
      id="dost-borclari"
      className="scroll-mt-24 rounded-[24px] border border-[#e6e4dd] bg-white p-5 shadow-[0_1px_2px_rgba(17,19,21,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#0f5132]" />
            <h3 className="text-base font-bold text-[#111315]">
              Dost / Qohum Borcları (Faizsiz)
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-[#57534e]">
            Kimdən borc aldığını və kimə borc verdiyini unutma — 1 kliklə
            nəzakətli WhatsApp xatırlatması kopyala.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-3.5 py-1.5 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
        >
          <Plus className="h-3.5 w-3.5" />
          Dost borcu əlavə et
        </button>
      </div>

      {/* Mini Summary */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
          <span className="text-[11px] text-[#57534e]">Mənim dostlara borcum</span>
          <p className="mt-0.5 text-lg font-bold text-[#be123c]">
            {formatAZN(totalBorrowed)}
          </p>
        </div>
        <div className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
          <span className="text-[11px] text-[#57534e]">
            Mənə qayıdacaq (Alacağım)
          </span>
          <p className="mt-0.5 text-lg font-bold text-[#0f5132]">
            +{formatAZN(totalLent)}
          </p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="mt-4 space-y-3 rounded-2xl border border-[#0f5132]/25 bg-[#f7f6f2] p-4"
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDirection("borrowed")}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                direction === "borrowed"
                  ? "bg-[#be123c] text-white"
                  : "border border-[#dcd9cf] bg-white text-[#57534e]"
              }`}
            >
              Borc aldım
            </button>
            <button
              type="button"
              onClick={() => setDirection("lent")}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                direction === "lent"
                  ? "bg-[#0f5132] text-white"
                  : "border border-[#dcd9cf] bg-white text-[#57534e]"
              }`}
            >
              Borc verdim (Alacağım)
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              required
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              placeholder="Adamın adı (məs: Kamran)"
              className="rounded-xl border border-[#dcd9cf] bg-white px-3 py-2 text-xs outline-none focus:border-[#0f5132]"
            />
            <input
              required
              type="number"
              step="0.5"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Məbləğ (₼)"
              className="rounded-xl border border-[#dcd9cf] bg-white px-3 py-2 text-xs outline-none focus:border-[#0f5132]"
            />
            <input
              value={dueLabel}
              onChange={(e) => setDueLabel(e.target.value)}
              placeholder="Vaxtı (məs: Növbəti maaşda)"
              className="rounded-xl border border-[#dcd9cf] bg-white px-3 py-2 text-xs outline-none focus:border-[#0f5132]"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#0f5132] px-4 py-2 text-xs font-bold text-white hover:bg-[#0b3d26]"
          >
            Yadda saxla
          </button>
        </form>
      )}

      {loans.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[#dcd9cf] bg-[#f7f6f2] px-4 py-3 text-center text-xs text-[#57534e]">
          Hələ dost və ya qohum borcu yazılmayıb. Yuxarıdakı düymə ilə 5 saniyəyə əlavə et.
        </p>
      ) : (
        <div className="mt-4 space-y-2">
          {loans.map((loan) => (
            <div
              key={loan.id}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                loan.settled
                  ? "border-[#e6e4dd] bg-[#f7f6f2]/60 opacity-65"
                  : "border-[#e6e4dd] bg-[#f7f6f2]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <HandCoins
                  className={`h-4 w-4 shrink-0 ${
                    loan.settled
                      ? "text-[#78716c]"
                      : loan.direction === "lent"
                      ? "text-[#0f5132]"
                      : "text-[#be123c]"
                  }`}
                />
                <div>
                  <span
                    className={`font-semibold text-[#111315] ${
                      loan.settled ? "line-through" : ""
                    }`}
                  >
                    {loan.personName}
                  </span>
                  <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#57534e]">
                    {loan.settled
                      ? "Bağlandı ✓"
                      : `${loan.direction === "lent" ? "Alacağım" : "Borcum"} · ${loan.dueLabel}`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`font-bold ${
                    loan.settled
                      ? "text-[#78716c] line-through"
                      : loan.direction === "lent"
                      ? "text-[#0f5132]"
                      : "text-[#be123c]"
                  }`}
                >
                  {loan.direction === "lent" ? "+" : "-"}
                  {formatAZN(loan.amount)}
                </span>
                {!loan.settled && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyReminder(loan)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#dcd9cf] bg-white px-2.5 py-1 text-[11px] font-medium text-[#44403c] hover:border-[#0f5132]/40"
                      title="WhatsApp/Telegram üçün nəzakətli xatırlatma kopyala"
                    >
                      {copiedId === loan.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#0f5132]" />
                          Kopyalandı
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Xatırlat
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        persist(
                          loans.map((l) =>
                            l.id === loan.id ? { ...l, settled: true } : l
                          )
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-2.5 py-1 text-[11px] font-semibold text-[#0f5132] hover:bg-[#dff0e7]"
                    >
                      <Check className="h-3 w-3" />
                      Qaytarıldı
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => persist(loans.filter((l) => l.id !== loan.id))}
                  title="Sil"
                  className="text-[#78716c] hover:text-[#be123c]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
