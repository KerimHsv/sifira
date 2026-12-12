"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Coins,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { Transaction } from "@/lib/types";
import {
  calculateRoundUp,
  detectCategoryAz,
  exportRowsToCsv,
  formatAZN,
  generateSampleCsv,
  parseBankCsv,
} from "@/lib/finance";

interface RoundUpTabProps {
  transactions: Transaction[];
  roundUpStep: number;
  setRoundUpStep: (step: number) => void;
  payoffThreshold: number;
  setPayoffThreshold: (v: number) => void;
  roundUpTotal: number;
  onAddTransaction: (tx: Omit<Transaction, "id">) => void;
  onImportTransactions: (txs: Transaction[]) => void;
  onDeleteTransaction: (id: string) => void;
  onApplyRoundUpPayoff: () => void;
}

const PRESET_STEPS = [1, 5, 10];

export default function RoundUpTab({
  transactions,
  roundUpStep,
  setRoundUpStep,
  payoffThreshold,
  setPayoffThreshold,
  roundUpTotal,
  onAddTransaction,
  onImportTransactions,
  onDeleteTransaction,
  onApplyRoundUpPayoff,
}: RoundUpTabProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [merchant, setMerchant] = useState("");
  const [category, setCategory] = useState("Market");
  const [autoDetected, setAutoDetected] = useState(false);
  const [amount, setAmount] = useState("");
  const [txSearch, setTxSearch] = useState("");
  const [txCategoryFilter, setTxCategoryFilter] = useState("all");
  const [customStep, setCustomStep] = useState(
    PRESET_STEPS.includes(roundUpStep) ? "" : String(roundUpStep)
  );
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const handleMerchantChange = (val: string) => {
    setMerchant(val);
    const detected = detectCategoryAz(val);
    if (detected) {
      setCategory(detected);
      setAutoDetected(true);
    } else {
      setAutoDetected(false);
    }
  };

  const filteredTransactions = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesCat =
        txCategoryFilter === "all" || tx.category === txCategoryFilter;
      const matchesQ =
        !q ||
        tx.merchant.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [transactions, txSearch, txCategoryFilter]);

  const handleExportCsv = () => {
    exportRowsToCsv(
      "sifira-xercler.csv",
      ["Tarix", "Açıqlama", "Kateqoriya", "Xərc (AZN)", "Xırda yığım (AZN)"],
      filteredTransactions.map((tx) => [
        tx.date,
        tx.merchant,
        tx.category,
        tx.amount.toFixed(2),
        calculateRoundUp(tx.amount, roundUpStep).toFixed(2),
      ])
    );
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!merchant.trim() || !Number.isFinite(val) || val <= 0) return;

    onAddTransaction({
      date: new Date().toISOString().slice(0, 10),
      merchant: merchant.trim(),
      category,
      amount: Number(val.toFixed(2)),
    });
    setMerchant("");
    setAmount("");
    setAutoDetected(false);
  };

  const handleCustomStepChange = (value: string) => {
    setCustomStep(value);
    const parsed = parseFloat(value.replace(",", "."));
    if (Number.isFinite(parsed) && parsed >= 0.5 && parsed <= 100) {
      setRoundUpStep(parsed);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = parseBankCsv(text);
      if (parsed.length > 0) {
        onImportTransactions(parsed);
        setImportMsg(`${parsed.length} əməliyyat uğurla yükləndi!`);
      } else {
        setImportMsg("CSV faylında uyğun əməliyyat tapılmadı.");
      }
      setTimeout(() => setImportMsg(null), 4000);
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  };

  const handleDownloadSample = () => {
    const blob = new Blob([generateSampleCsv()], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sifira-numune-cixaris.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const previewRoundUp = amount
    ? calculateRoundUp(parseFloat(amount), roundUpStep)
    : 0;

  return (
    <div className="space-y-6">
      {/* Top Settings Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#111315]">
              Xərcləri Neçə Manata Tamamlayaq?
            </h3>
            <img
              src="/icons/3d/calculator.png"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            />
          </div>
          <p className="mt-1 text-xs text-[#57534e]">
            Kartla ödədikdə qalan xırda pulu borc üçün kənara qoyur.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {PRESET_STEPS.map((step) => (
              <button
                key={step}
                onClick={() => {
                  setRoundUpStep(step);
                  setCustomStep("");
                }}
                className={`rounded-xl border py-2 text-sm font-bold transition ${
                  roundUpStep === step
                    ? "border-[#0f5132] bg-[#e8f4ee] text-[#0f5132]"
                    : "border-[#e6e4dd] bg-[#f2f0ea] text-[#57534e] hover:border-[#d6d3c9]"
                }`}
              >
                {step} ₼
              </button>
            ))}
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <span className="shrink-0 text-xs text-[#57534e]">Xüsusi:</span>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="100"
              value={customStep}
              onChange={(e) => handleCustomStepChange(e.target.value)}
              placeholder="Məs: 2, 3, 20"
              className="w-full rounded-lg border border-[#d6d3c9] bg-[#f2f0ea] px-2.5 py-1.5 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
            />
            <span className="text-xs font-semibold text-[#57534e]">₼</span>
          </div>

          <p className="mt-2.5 text-[11px] text-[#57534e]">
            Nümunə: <span className="text-[#1c1917]">4.30 ₼</span> xərc →{" "}
            <span className="font-semibold text-[#0f5132]">
              +{formatAZN(calculateRoundUp(4.3, roundUpStep))}
            </span>{" "}
            borc fonduna
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#111315]">
              Nə Qədər Yığılanda Borcdan Çıxaq?
            </h3>
            <img
              src="/icons/3d/target.png"
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            />
          </div>
          <p className="mt-1 text-xs text-[#57534e]">
            Xırda pullar bu məbləğə çatanda borc ödənişi üçün hazır olur.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[10, 20, 50].map((th) => (
              <button
                key={th}
                onClick={() => setPayoffThreshold(th)}
                className={`rounded-xl border py-2 text-sm font-bold transition ${
                  payoffThreshold === th
                    ? "border-sky-500 bg-[#e0f2fe] text-[#0369a1]"
                    : "border-[#e6e4dd] bg-[#f2f0ea] text-[#57534e] hover:border-[#d6d3c9]"
                }`}
              >
                {th} ₼
              </button>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-[#f2f0ea] px-3 py-2.5 text-xs">
            <span className="text-[#57534e]">Hazırda yığılıb:</span>
            <span className="text-sm font-bold text-[#0f5132]">
              {formatAZN(roundUpTotal)}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#0f5132]/25 bg-[#eef6f1] p-5">
          <div>
            <div className="flex items-center justify-between gap-2 text-[#0f5132]">
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                <h3 className="text-sm font-semibold">
                  Bank Xərclərini Faylla Yüklə
                </h3>
              </div>
              <img
                src="/icons/3d/wallet.png"
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
              />
            </div>
            <p className="mt-1 text-xs text-[#57534e]">
              Kapital Bank, ABB, LeoBank və ya Unibank çıxarışını yükləyərək
              bütün xərcləri saniyələr içində hesablayın.
            </p>
          </div>

          {importMsg && (
            <div className="mt-2 rounded-lg bg-[#dff0e7] px-3 py-1.5 text-xs text-[#14532d]">
              {importMsg}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0f5132] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0b3d26]"
            >
              <Upload className="h-3.5 w-3.5" />
              CSV seç
            </button>
            <button
              onClick={handleDownloadSample}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#d6d3c9] bg-white px-3 py-2 text-xs font-medium text-[#1c1917] hover:bg-[#eceae3]"
            >
              <Download className="h-3.5 w-3.5" />
              Nümunə CSV
            </button>
          </div>
        </div>
      </div>

      {/* Manual Quick Expense Form */}
      <form
        onSubmit={handleManualAdd}
        className="rounded-2xl border border-[#e6e4dd] bg-white p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#111315]">
            Əllə Xərc Əlavə Et
          </h3>
          {previewRoundUp > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f4ee] px-2.5 py-1 text-xs font-semibold text-[#0f5132]">
              <Sparkles className="h-3 w-3" />+{formatAZN(previewRoundUp)} borc
              fonduna əlavə olunacaq
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <input
              required
              value={merchant}
              onChange={(e) => handleMerchantChange(e.target.value)}
              placeholder="Məs: Bravo, Wolt, Bolt, Azpetrol, Zeytun Aptek"
              className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
            />
            {autoDetected && (
              <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full bg-[#e8f4ee] px-2 py-0.5 text-[10px] font-semibold text-[#0f5132]">
                Avto: {category} ✨
              </span>
            )}
          </div>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setAutoDetected(false);
            }}
            className="rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
          >
            <option>Market</option>
            <option>Yemək</option>
            <option>Kafe</option>
            <option>Nəqliyyat</option>
            <option>Yanacaq</option>
            <option>Alış-veriş</option>
            <option>Əyləncə</option>
            <option>Sağlamlıq</option>
            <option>Rabitə</option>
            <option>Digər</option>
          </select>
          <div className="flex gap-2">
            <input
              required
              type="number"
              step="0.01"
              min="0.1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Məbləğ (₼)"
              className="w-full rounded-xl border border-[#d6d3c9] bg-[#f2f0ea] px-3 py-2 text-sm text-[#111315] outline-none focus:border-[#0f5132]"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#0f5132] px-3.5 py-2 text-white hover:bg-[#0b3d26]"
              title="Əlavə et"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-[24px] border border-[#e6e4dd] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e4dd] px-5 py-4">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-[#0f5132]" />
            <h3 className="text-sm font-semibold text-[#111315]">
              Son Əməliyyatlar ({filteredTransactions.length})
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#78716c]" />
              <input
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Xərc axtar..."
                className="w-36 rounded-full border border-[#e6e4dd] bg-[#f7f6f2] py-1.5 pr-3 pl-8 text-xs text-[#111315] placeholder:text-[#78716c] outline-none focus:border-[#0f5132]"
              />
            </div>
            <select
              value={txCategoryFilter}
              onChange={(e) => setTxCategoryFilter(e.target.value)}
              className="rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-1.5 text-xs text-[#1c1917] outline-none focus:border-[#0f5132]"
            >
              <option value="all">Bütün kateqoriyalar</option>
              <option>Market</option>
              <option>Yemək</option>
              <option>Kafe</option>
              <option>Nəqliyyat</option>
              <option>Yanacaq</option>
              <option>Alış-veriş</option>
              <option>Əyləncə</option>
              <option>Sağlamlıq</option>
              <option>Rabitə</option>
              <option>Digər</option>
            </select>
            {filteredTransactions.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1 rounded-full border border-[#e6e4dd] bg-[#f2f0ea] px-3 py-1.5 text-xs font-medium text-[#1c1917] transition hover:bg-[#eceae3]"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#0f5132]" />
                Excel (CSV)
              </button>
            )}
            {roundUpTotal > 0 && (
              <button
                onClick={onApplyRoundUpPayoff}
                className="rounded-full bg-[#e8f4ee] px-3 py-1.5 text-xs font-semibold text-[#0f5132] transition hover:bg-[#d7ebe0]"
              >
                Yığılan {formatAZN(roundUpTotal)}-ı borcdan çıx
              </button>
            )}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#78716c]">
            Uyğun əməliyyat tapılmadı.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e6e4dd] bg-[#f2f0ea] text-xs text-[#57534e]">
                <tr>
                  <th className="px-5 py-3 font-medium">Tarix</th>
                  <th className="px-5 py-3 font-medium">Açıqlama</th>
                  <th className="px-5 py-3 font-medium">Kateqoriya</th>
                  <th className="px-5 py-3 text-right font-medium">Xərc</th>
                  <th className="px-5 py-3 text-right font-medium">
                    Kənara qoyulan ({roundUpStep} ₼)
                  </th>
                  <th className="px-5 py-3 text-right font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceae3]">
                {filteredTransactions.map((tx) => {
                  const ru = calculateRoundUp(tx.amount, roundUpStep);
                  return (
                    <tr
                      key={tx.id}
                      className="transition hover:bg-[#f7f6f2]"
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-[#57534e]">
                        {tx.date}
                      </td>
                      <td className="px-5 py-3 font-medium text-[#111315]">
                        {tx.merchant}
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-md bg-[#eceae3] px-2 py-0.5 text-xs text-[#44403c]">
                          {tx.category}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right text-[#44403c]">
                        {formatAZN(tx.amount)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-[#0f5132]">
                        {ru > 0 ? `+${formatAZN(ru)}` : "0.00 ₼"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="text-[#78716c] transition hover:text-[#be123c]"
                          title="Sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
