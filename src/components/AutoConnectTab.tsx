"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  MessageSquareText,
  Send,
  Smartphone,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import {
  ParsedBankItem,
  SAMPLE_BANK_SMS_TEXT,
  parseBankSmsAz,
  parsedItemsToTransactions,
} from "@/lib/bankParser";
import {
  calculateRoundUp,
  formatAZN,
  generateSampleCsv,
} from "@/lib/finance";
import { Transaction } from "@/lib/types";
import StatsLockOverlay from "@/components/StatsLockOverlay";

interface AutoConnectTabProps {
  roundUpStep: number;
  onImportTransactions: (txs: Transaction[]) => void;
  onWebhookLiveSynced?: (txs: Transaction[]) => void;
  isPro: boolean;
  trialUsed: boolean;
  onStartTrial: () => void;
  onOpenPricing: () => void;
}

const DEMO_APPLE_PAY_SAMPLES = [
  { merchant: "Bravo Supermarket", amount: 14.6 },
  { merchant: "Coffee Moffie", amount: 6.8 },
  { merchant: "Wolt Çatdırılma", amount: 18.4 },
  { merchant: "Bolt Taksi", amount: 5.3 },
  { merchant: "Azpetrol YDM", amount: 31.2 },
];

export default function AutoConnectTab({
  roundUpStep,
  onImportTransactions,
  onWebhookLiveSynced,
  isPro,
  trialUsed,
  onStartTrial,
  onOpenPricing,
}: AutoConnectTabProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [webhookToken, setWebhookToken] = useState<string>("");
  const [origin, setOrigin] = useState<string>("https://sifira.az");
  const [guidePlatform, setGuidePlatform] = useState<"ios" | "android">("ios");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [sampleIndex, setSampleIndex] = useState(0);

  // SMS Parser state
  const [smsText, setSmsText] = useState("");
  const [parsedItems, setParsedItems] = useState<ParsedBankItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [importBanner, setImportBanner] = useState<string | null>(null);

  // Statement upload state
  const [uploadingFile, setUploadingFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
    fetch("/api/webhook/token")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.token) setWebhookToken(d.token);
      })
      .catch(() => {});
  }, []);

  const webhookUrl = webhookToken
    ? `${origin}/api/webhook/transaction?token=${webhookToken}`
    : `${origin}/api/webhook/transaction?token=...`;

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleSimulateApplePay = async () => {
    if (!webhookToken || testingWebhook) return;
    setTestingWebhook(true);
    setTestResult(null);

    const sample =
      DEMO_APPLE_PAY_SAMPLES[sampleIndex % DEMO_APPLE_PAY_SAMPLES.length];
    setSampleIndex((i) => i + 1);

    try {
      const res = await fetch(
        `/api/webhook/transaction?token=${encodeURIComponent(webhookToken)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchant: sample.merchant,
            amount: sample.amount,
            source: "apple_pay",
          }),
        }
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data.transactions)) {
        // Pull immediately via drain so the inbox stays clean and UI updates instantly
        await fetch(
          `/api/webhook/transaction?token=${encodeURIComponent(webhookToken)}&drain=1`
        ).catch(() => {});

        const mapped: Transaction[] = data.transactions.map(
          (t: Transaction) => ({
            id: t.id,
            date: t.date,
            merchant: t.merchant,
            category: t.category,
            amount: t.amount,
          })
        );
        if (onWebhookLiveSynced) {
          onWebhookLiveSynced(mapped);
        } else {
          onImportTransactions(mapped);
        }
        const tx = mapped[0];
        const ru = calculateRoundUp(tx.amount, roundUpStep);
        setTestResult(
          `Canlı qəbul edildi! "${tx.merchant}" (${formatAZN(tx.amount)} · ${tx.category}) xərclərə düşdü, +${formatAZN(ru)} xırda yığıma əlavə olundu.`
        );
      } else {
        setTestResult(data.error || "Test göndərilə bilmədi.");
      }
    } catch {
      setTestResult("Bağlantı xətası baş verdi.");
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleParseSms = () => {
    setFileError(null);
    const items = parseBankSmsAz(smsText);
    setParsedItems(items);
    setSelectedIds(items.map((i) => i.id));
    if (items.length === 0) {
      setImportBanner(
        "SMS mətnində xərc məbləği tapılmadı. Nümunə düyməsi ilə formatı yoxla."
      );
    } else {
      setImportBanner(null);
    }
  };

  const handleFillSampleSms = () => {
    setSmsText(SAMPLE_BANK_SMS_TEXT);
    const items = parseBankSmsAz(SAMPLE_BANK_SMS_TEXT);
    setParsedItems(items);
    setSelectedIds(items.map((i) => i.id));
    setImportBanner(null);
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirmImport = () => {
    const chosen = parsedItems.filter((item) => selectedIds.includes(item.id));
    if (chosen.length === 0) return;
    const txs = parsedItemsToTransactions(chosen);
    onImportTransactions(txs);
    const totalRu = txs.reduce(
      (sum, t) => sum + calculateRoundUp(t.amount, roundUpStep),
      0
    );
    setImportBanner(
      `${txs.length} bank xərci əlavə olundu! Xırda yığımına +${formatAZN(totalRu)} əlavə edildi.`
    );
    setParsedItems([]);
    setSelectedIds([]);
    setSmsText("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingFile(true);
    setFileError(null);
    setImportBanner(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/parse-statement", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setFileError(data.error || "Fayl oxunmadı.");
      } else if (Array.isArray(data.items) && data.items.length > 0) {
        setParsedItems(data.items);
        setSelectedIds(data.items.map((i: ParsedBankItem) => i.id));
        setImportBanner(
          `"${file.name}" faylından ${data.items.length} əməliyyat oxundu. Aşağıdan təsdiqləyib əlavə et.`
        );
      } else {
        setFileError(
          data.message || "Faylda uyğun xərc sətirləri tapılmadı."
        );
      }
    } catch {
      setFileError("Fayl göndərilərkən xəta baş verdi.");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const blob = new Blob(["\uFEFF" + generateSampleCsv()], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sifira-birbank-numune.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const iosJsonSnippet = `{
  "merchant": "[Merchant]",
  "amount": "[Amount]",
  "source": "apple_pay"
}`;

  const androidJsonSnippet = `{
  "sms": "[not_text]",
  "source": "android_sms"
}`;

  return (
    <div className="relative overflow-hidden rounded-[24px]">
      {!isPro && (
        <StatsLockOverlay
          title="Avto-Kart (Apple Pay, SMS & PDF) Pro plandadır"
          description="Pulsuz planda xərclər əllə yazılır. Apple Pay avtomatik ötürmə, Birbank/ABB/LeoBank SMS toplu oxuyucu və PDF çıxarış üçün 3 gün pulsuz sına."
          trialUsed={trialUsed}
          onStartTrial={onStartTrial}
          onOpenPricing={onOpenPricing}
        />
      )}
      <div className={`space-y-6 ${!isPro ? "select-none blur-sm pointer-events-none" : ""}`}>
      {/* Intro Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#0f5132]/20 bg-gradient-to-r from-[#e9f4ee] via-white to-white p-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f4ee] px-2.5 py-0.5 text-[11px] font-semibold text-[#0f5132]">
            <Zap className="h-3 w-3" />
            Mərhələ 1 · 0 ₼ · Bank şifrəsi tələb etmir
          </div>
          <h2 className="text-base font-semibold text-[#111315] sm:text-lg">
            Kart xərclərini avtomatik Sifira-ya ötür
          </h2>
          <p className="max-w-2xl text-xs text-[#57534e]">
            Bank kartının PIN və ya şifrəsini vermədən — Apple Pay ödənişi, bank
            SMS bildirişləri və ya Birbank / ABB / LeoBank çıxarışı ilə bütün
            xərclərin avtomatik düşsün.
          </p>
        </div>
        <img
          src="/icons/3d/rocket.png"
          alt=""
          aria-hidden="true"
          width={52}
          height={52}
          className="h-13 w-13 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
        />
      </div>

      {/* Section 1: Apple Pay (iOS) & Android Live Webhook */}
      <section className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-[#0f5132]" />
              <h3 className="text-sm font-semibold text-[#111315] sm:text-base">
                1. Apple Pay (iPhone) &amp; Android Avtomatik Ötürmə
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#57534e]">
              Telefonla kart ödənişi edən kimi 2 saniyəyə Sifira-ya düşür — Safe-to-Spend,
              Xırda Yığım və AI Köməkçi özü yenilənir.
            </p>
          </div>

          <div className="inline-flex rounded-full border border-[#e6e4dd] bg-[#f7f6f2] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setGuidePlatform("ios")}
              className={`rounded-full px-3 py-1 font-semibold transition ${
                guidePlatform === "ios"
                  ? "bg-[#0f5132] text-white"
                  : "text-[#57534e] hover:text-[#111315]"
              }`}
            >
              iPhone (Apple Pay)
            </button>
            <button
              type="button"
              onClick={() => setGuidePlatform("android")}
              className={`rounded-full px-3 py-1 font-semibold transition ${
                guidePlatform === "android"
                  ? "bg-[#0f5132] text-white"
                  : "text-[#57534e] hover:text-[#111315]"
              }`}
            >
              Android (Bank SMS)
            </button>
          </div>
        </div>

        {/* Personal Webhook URL + Live Test */}
        <div className="mt-4 rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#57534e]">
              Sənin şəxsi gizli Webhook linkin
            </span>
            <span className="rounded-full bg-[#eef6f1] px-2 py-0.5 text-[10px] font-medium text-[#0f5132]">
              HMAC imzalı · yalnız sənin hesabına yazır
            </span>
          </div>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <code className="flex-1 overflow-x-auto rounded-xl border border-[#e6e4dd] bg-white px-3 py-2 text-xs text-[#0f5132]">
              {webhookUrl}
            </code>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => handleCopy("url", webhookUrl)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e4dd] bg-[#f2f0ea] px-3 py-2 text-xs font-semibold text-[#111315] transition hover:bg-[#eceae3]"
              >
                {copiedKey === "url" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0f5132]" />
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Linki kopyala
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={testingWebhook || !webhookToken}
                onClick={handleSimulateApplePay}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5132] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0b3d26] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {testingWebhook ? "Göndərilir..." : "Canlı test et"}
              </button>
            </div>
          </div>

          {testResult && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#0f5132]/25 bg-[#eef6f1] px-3 py-2 text-xs text-[#14532d]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0f5132]" />
              <span>{testResult}</span>
            </div>
          )}
        </div>

        {/* Step-by-step Setup Guide */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-2.5 lg:col-span-2">
            {guidePlatform === "ios" ? (
              <>
                <p className="text-xs font-semibold text-[#111315]">
                  iPhone-da 60 saniyəlik quraşdırma (Shortcuts tətbiqi):
                </p>
                <ol className="space-y-2 text-xs text-[#44403c]">
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      1
                    </span>
                    <span>
                      iPhone-da hazır olan{" "}
                      <strong className="text-[#111315]">Shortcuts (Kəsə Yollar)</strong>{" "}
                      tətbiqini aç → aşağıdan{" "}
                      <strong className="text-[#111315]">Automation</strong> →{" "}
                      <strong className="text-[#111315]">+</strong> düyməsinə bas.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      2
                    </span>
                    <span>
                      Siyahıdan <strong className="text-[#111315]">Transaction (Apple Pay)</strong>{" "}
                      seç, istədiyin kartları (Birbank, ABB, LeoBank) işarələ və{" "}
                      <strong className="text-[#111315]">Run Immediately</strong> seç.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      3
                    </span>
                    <span>
                      Hərəkət kimi{" "}
                      <strong className="text-[#111315]">Get Contents of URL</strong>{" "}
                      əlavə et, yuxarıdakı şəxsi linkini yapışdır, metodu{" "}
                      <strong className="text-[#111315]">POST</strong>, Request Body-ni{" "}
                      <strong className="text-[#111315]">JSON</strong> et.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      4
                    </span>
                    <span>
                      Sağdakı <code className="text-[#0f5132]">merchant</code>{" "}
                      və <code className="text-[#0f5132]">amount</code>{" "}
                      sahələrini Shortcut Input-dan bağla — hazırdır!
                    </span>
                  </li>
                </ol>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold text-[#111315]">
                  Android-də 60 saniyəlik quraşdırma (MacroDroid — pulsuz):
                </p>
                <ol className="space-y-2 text-xs text-[#44403c]">
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      1
                    </span>
                    <span>
                      Play Store-dan pulsuz{" "}
                      <strong className="text-[#111315]">MacroDroid</strong> yüklə və{" "}
                      <strong className="text-[#111315]">Add Macro</strong> seç.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      2
                    </span>
                    <span>
                      <strong className="text-[#111315]">Trigger:</strong>{" "}
                      Notification Received → tətbiq olaraq{" "}
                      <strong className="text-[#111315]">Birbank, ABB, LeoBank, UBank</strong>{" "}
                      və ya SMS seç.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      3
                    </span>
                    <span>
                      <strong className="text-[#111315]">Action:</strong> HTTP Request →
                      Method <strong className="text-[#111315]">POST</strong>, URL
                      olaraq yuxarıdakı şəxsi linkini yapışdır.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dff0e7] text-[11px] font-bold text-[#0f5132]">
                      4
                    </span>
                    <span>
                      Content Body hissəsinə sağdakı JSON-u yapışdır — hər bank
                      bildirişi avtomatik Sifira-da oxunacaq!
                    </span>
                  </li>
                </ol>
              </>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#57534e]">
                  JSON Body nümunəsi
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      "json",
                      guidePlatform === "ios"
                        ? iosJsonSnippet
                        : androidJsonSnippet
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0f5132] hover:text-[#0f5132]"
                >
                  {copiedKey === "json" ? (
                    <>
                      <Check className="h-3 w-3" /> Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Kopyala
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-xl bg-white p-3 font-mono text-[11px] leading-relaxed text-[#0f5132]">
                {guidePlatform === "ios" ? iosJsonSnippet : androidJsonSnippet}
              </pre>
            </div>
            <p className="mt-2.5 text-[11px] text-[#78716c]">
              Qeyd: Hazırda lokal testdəsən (<code className="text-[#44403c]">localhost</code>).
              Saytı pulsuz Vercel-ə çıxaranda link avtomatik{" "}
              <code className="text-[#44403c]">https://...vercel.app</code> olub
              telefondan birbaşa işləyəcək.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2 & 3 Grid: Bank SMS Bulk Parser + Statement Upload */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Bank SMS Paste Parser */}
        <section className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquareText className="h-4 w-4 text-[#0f5132]" />
                <h3 className="text-sm font-semibold text-[#111315]">
                  2. Bank SMS / Bildiriş Yapışdır (Toplu Oxu)
                </h3>
              </div>
              <p className="mt-1 text-xs text-[#57534e]">
                Kapital Bank (Birbank), ABB, LeoBank, UBank və ya Paşa Bank
                SMS-lərini kopyalayıb bura at — qalıq/balans hissəsini özü
                ayırır, mağazanı və kateqoriyanı avtomatik tapır.
              </p>
            </div>
            <img
              src="/icons/3d/magic.png"
              alt=""
              aria-hidden="true"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
            />
          </div>

          <textarea
            rows={5}
            value={smsText}
            onChange={(e) => setSmsText(e.target.value)}
            placeholder={`Məsələn:\nKapital Bank: Kart *4821 -18.40 AZN BRAVO SUPERMARKET 12.12.2026 Balans: 612.10 AZN\nABB: 14.90 AZN odenis WOLT BAKU 11.12.2026. Qaliq: 245.50 AZN`}
            className="mt-3 w-full rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5 text-xs leading-relaxed text-[#111315] placeholder:text-[#78716c] outline-none focus:border-[#0f5132]"
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleParseSms}
              disabled={!smsText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5132] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b3d26] disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5" />
              SMS-ləri Oxu
            </button>
            <button
              type="button"
              onClick={handleFillSampleSms}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e4dd] bg-[#f2f0ea] px-3.5 py-2 text-xs font-medium text-[#1c1917] transition hover:bg-[#eceae3]"
            >
              5 nümunə SMS doldur
            </button>
          </div>
        </section>

        {/* CSV / TXT / PDF Statement Upload */}
        <section className="flex flex-col justify-between rounded-[24px] border border-[#e6e4dd] bg-white p-5 lg:col-span-2">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#0f5132]" />
                  <h3 className="text-sm font-semibold text-[#111315]">
                    3. Bank Çıxarışı Yüklə (CSV / PDF)
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#57534e]">
                  Birbank, ABB, LeoBank və ya Unibank tətbiqindən çıxardığın{" "}
                  <strong className="text-[#1c1917]">.csv</strong>,{" "}
                  <strong className="text-[#1c1917]">.txt</strong> və ya{" "}
                  <strong className="text-[#1c1917]">.pdf</strong> faylını seç.
                  Fayl serverdə saxlanmır.
                </p>
              </div>
              <img
                src="/icons/3d/wallet.png"
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]"
              />
            </div>

            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt,.pdf,text/csv,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
            />

            <button
              type="button"
              disabled={uploadingFile}
              onClick={() => fileRef.current?.click()}
              className="mt-4 flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#0f5132]/35 bg-[#f3f9f6] px-4 py-7 text-center transition hover:border-[#0f5132] hover:bg-[#e8f4ee]"
            >
              <Upload className="h-6 w-6 text-[#0f5132]" />
              <span className="text-xs font-semibold text-[#111315]">
                {uploadingFile
                  ? "Çıxarış oxunur..."
                  : "CSV, TXT və ya PDF çıxarış seç"}
              </span>
              <span className="text-[11px] text-[#57534e]">
                Maks. 5 MB · Avtomatik kateqoriya + xırda yığım
              </span>
            </button>

            {fileError && (
              <div className="mt-3 rounded-xl border border-[#d97706]/25 bg-[#fef9e7] px-3 py-2 text-xs text-[#92400e]">
                {fileError}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleDownloadSampleCsv}
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#e6e4dd] bg-[#f2f0ea] px-3 py-2 text-xs font-medium text-[#44403c] transition hover:bg-[#eceae3] hover:text-[#111315]"
          >
            <Download className="h-3.5 w-3.5" />
            Nümunə Birbank CSV faylını yüklə
          </button>
        </section>
      </div>

      {/* Feedback Banner */}
      {importBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#0f5132]/30 bg-[#eef6f1] px-4 py-3 text-xs font-medium text-[#14532d]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0f5132]" />
          <span>{importBanner}</span>
        </div>
      )}

      {/* Parsed Preview Table */}
      {parsedItems.length > 0 && (
        <section className="overflow-hidden rounded-[24px] border border-[#0f5132]/25 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e4dd] px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111315]">
                Tapılan Bank Əməliyyatları ({selectedIds.length} /{" "}
                {parsedItems.length} seçilib)
              </h3>
              <p className="text-xs text-[#57534e]">
                Təsdiqləməzdən əvvəl istəmədiyin sətirləri çıxara bilərsən.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setParsedItems([]);
                  setSelectedIds([]);
                }}
                className="rounded-xl border border-[#e6e4dd] px-3 py-2 text-xs font-medium text-[#57534e] hover:text-[#111315]"
              >
                Ləğv et
              </button>
              <button
                type="button"
                disabled={selectedIds.length === 0}
                onClick={handleConfirmImport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f5132] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b3d26] disabled:opacity-40"
              >
                <Check className="h-3.5 w-3.5" />
                Seçilənləri Xərclərə Əlavə Et ({selectedIds.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#e6e4dd] bg-[#f2f0ea] text-[#57534e]">
                <tr>
                  <th className="px-4 py-2.5">Seç</th>
                  <th className="px-4 py-2.5">Tarix</th>
                  <th className="px-4 py-2.5">Mağaza / Açıqlama</th>
                  <th className="px-4 py-2.5">Kateqoriya</th>
                  <th className="px-4 py-2.5 text-right">Xərc</th>
                  <th className="px-4 py-2.5 text-right">
                    Xırda ({roundUpStep} ₼)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceae3]">
                {parsedItems.map((item) => {
                  const checked = selectedIds.includes(item.id);
                  const ru = calculateRoundUp(item.amount, roundUpStep);
                  return (
                    <tr
                      key={item.id}
                      onClick={() => handleToggleSelect(item.id)}
                      className={`cursor-pointer transition ${
                        checked
                          ? "bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08]"
                          : "opacity-50 hover:opacity-80"
                      }`}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}}
                          className="h-3.5 w-3.5 accent-[#0f5132]"
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[#57534e]">
                        {item.date}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-[#111315]">
                            {item.merchant}
                          </span>
                          {item.bank && (
                            <span className="rounded-full bg-[#f2f0ea] px-2 py-0.5 text-[10px] text-[#44403c]">
                              {item.bank}
                            </span>
                          )}
                          {item.isLikelySubscription && (
                            <span className="rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-semibold text-[#b45309]">
                              Abunəlik ola bilər
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#eceae3] px-2 py-0.5 text-[#1c1917]">
                          {item.category}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-[#1c1917]">
                        {formatAZN(item.amount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-[#0f5132]">
                        +{formatAZN(ru)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
      </div>
    </div>
  );
}
