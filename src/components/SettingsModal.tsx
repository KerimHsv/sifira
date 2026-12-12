"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { openMonthlyPdfReport } from "@/lib/pdfReport";
import { DebtFreeDateResult, HealthScoreResult } from "@/lib/insights";
import {
  Debt,
  PaymentRecord,
  SavingsGoal,
  Subscription,
  Transaction,
} from "@/lib/types";
import { exportRowsToCsv, getSubscriptionMonthlyAZN } from "@/lib/finance";

interface SessionUser {
  id: string;
  name: string;
  email: string;
}

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  user: SessionUser | null;
  onUserUpdated: (user: SessionUser) => void;
  debts: Debt[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  paymentHistory: PaymentRecord[];
  goals: SavingsGoal[];
  fullBackupData: Record<string, unknown>;
  onRestoreBackup: (data: Record<string, unknown>) => void;
  isPro: boolean;
  onOpenPricing: () => void;
  monthlyIncome: number;
  health: HealthScoreResult;
  debtFree: DebtFreeDateResult;
  interestSaved: number;
  monthsSaved: number;
}

export default function SettingsModal({
  open,
  onClose,
  user,
  onUserUpdated,
  debts,
  subscriptions,
  transactions,
  paymentHistory,
  fullBackupData,
  onRestoreBackup,
  isPro,
  onOpenPricing,
  monthlyIncome,
  health,
  debtFree,
  interestSaved,
  monthsSaved,
}: SettingsModalProps) {
  const backupRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Family / Couple sharing state
  const [partnerName, setPartnerName] = useState("");
  const [partnerEmail, setPartnerEmail] = useState("");
  const [familyActive, setFamilyActive] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sifira_family_share_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.partnerName === "string")
          setPartnerName(parsed.partnerName);
        if (typeof parsed.partnerEmail === "string")
          setPartnerEmail(parsed.partnerEmail);
        if (typeof parsed.familyActive === "boolean")
          setFamilyActive(parsed.familyActive);
      }
    } catch {
      // Ignore
    }
  }, []);

  if (!open) return null;

  const handleSaveFamily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro) {
      onClose();
      onOpenPricing();
      return;
    }
    if (!partnerName.trim()) return;
    setFamilyActive(true);
    try {
      localStorage.setItem(
        "sifira_family_share_v1",
        JSON.stringify({
          partnerName: partnerName.trim(),
          partnerEmail: partnerEmail.trim(),
          familyActive: true,
        })
      );
    } catch {
      // Ignore
    }
    setStatusMsg(
      `Ailə hesabı aktiv oldu! ${partnerName.trim()} üçün dəvət linkini aşağıdan kopyalayıb göndərə bilərsən.`
    );
  };

  const handleOpenPdf = () => {
    if (!isPro) {
      onClose();
      onOpenPricing();
      return;
    }
    openMonthlyPdfReport({
      userName: user?.name,
      partnerName: familyActive ? partnerName : undefined,
      monthlyIncome,
      debts,
      subscriptions,
      transactions,
      health,
      debtFree,
      interestSaved,
      monthsSaved,
    });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSaving(true);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Xəta baş verdi.");
      } else {
        onUserUpdated(data.user);
        setCurrentPassword("");
        setNewPassword("");
        setStatusMsg("Profil məlumatların yeniləndi!");
      }
    } catch {
      setErrorMsg("Serverlə əlaqə xətası.");
    } finally {
      setSaving(false);
    }
  };

  const handleExportDebts = () => {
    exportRowsToCsv(
      "sifira-borclar.csv",
      ["Ad", "Bank", "Növ", "Qalıq (AZN)", "Faiz (%)", "Aylıq ödəniş", "Gün"],
      debts.map((d) => [
        d.name,
        d.bank,
        d.type,
        d.balance.toFixed(2),
        d.apr,
        d.minPayment.toFixed(2),
        d.dueDay,
      ])
    );
  };

  const handleExportSubs = () => {
    exportRowsToCsv(
      "sifira-abunelikler.csv",
      ["Proqram", "Plan", "Qiymət", "Valyuta", "Aylıq (AZN)", "Yenilənmə", "Status"],
      subscriptions.map((s) => [
        s.name,
        s.planName,
        s.price,
        s.currency,
        getSubscriptionMonthlyAZN(s).toFixed(2),
        s.nextBillingDate,
        s.status === "active" ? "Aktiv" : "Dayandırılıb",
      ])
    );
  };

  const handleExportHistory = () => {
    exportRowsToCsv(
      "sifira-odenis-tarixcesi.csv",
      ["Tarix", "Borc", "Məbləğ (AZN)", "Mənbə"],
      paymentHistory.map((p) => [p.date, p.debtName, p.amount.toFixed(2), p.source])
    );
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(fullBackupData, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sifira-ehtiyat-nusxe-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Tam ehtiyat nüsxə (JSON) yükləndi!");
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        onRestoreBackup(parsed);
        setStatusMsg("Ehtiyat nüsxə uğurla bərpa edildi!");
      } catch {
        setErrorMsg("JSON faylı düzgün formatda deyil.");
      }
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Profil və Ayarlar"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-[#dcd9cf] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e6e4dd] pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#0f5132]" />
            <h2 className="text-base font-bold text-[#111315]">
              Profil, Eksport və Ayarlar
            </h2>
          </div>
          <button
            type="button"
            aria-label="Bağla"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e4dd] text-[#57534e] hover:bg-[#eceae3] hover:text-[#111315]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {statusMsg && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#0f5132]/30 bg-[#eef6f1] px-3.5 py-2.5 text-xs text-[#14532d]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0f5132]" />
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mt-4 rounded-xl border border-rose-500/35 bg-[#fff1f2] px-3.5 py-2.5 text-xs text-[#9f1239]">
            {errorMsg}
          </div>
        )}

        {/* Section 1: Profile & Password */}
        {user ? (
          <form onSubmit={handleProfileSave} className="mt-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              <User className="h-3.5 w-3.5 text-[#0f5132]" />
              Hesab Məlumatları
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ad və Soyad"
                className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2.5 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-poçt"
                className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2.5 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
              />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Hazırkı şifrə (dəyişmək üçün)"
                className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2.5 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Yeni şifrə (min. 8 simvol, A-z, 0-9, !@#)"
                className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2.5 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#0f5132] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0b3d26] disabled:opacity-60"
            >
              {saving ? "Yadda saxlanılır..." : "Profili yenilə"}
            </button>
          </form>
        ) : (
          <div className="mt-5 rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-4 text-xs text-[#57534e]">
            Hazırda qonaq (Demo) rejimindəsən. Məlumatlarını şəxsi hesabına
            bağlamaq üçün yuxarıdan <strong>İndi pulsuz başla</strong> düyməsi
            ilə qeydiyyatdan keç.
          </div>
        )}

        {/* Section 2: Family / Couple Shared Account (1 payment = 2 people) */}
        <form
          onSubmit={handleSaveFamily}
          className="mt-6 border-t border-[#e6e4dd] pt-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              <Users className="h-3.5 w-3.5 text-[#0f5132]" />
              Ailə / Cütlük Ortaq Hesabı (1 ödəniş = 2 nəfər)
            </div>
            {!isPro && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold text-[#b45309]">
                <Lock className="h-2.5 w-2.5" /> Pro
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#78716c]">
            Həyat yoldaşını və ya ailə üzvünü pulsuz əlavə et — ortaq borc və
            büdcəni birlikdə izləyin.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Partnyorun adı (məs: Aysel)"
              className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
            />
            <input
              type="email"
              value={partnerEmail}
              onChange={(e) => setPartnerEmail(e.target.value)}
              placeholder="E-poçtu (istəyə bağlı)"
              className="rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2 text-xs text-[#111315] outline-none focus:border-[#0f5132]"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f4ee] px-4 py-1.5 text-xs font-semibold text-[#0f5132] ring-1 ring-[#0f5132]/25 transition hover:bg-[#d7ebe0]"
            >
              {!isPro && <Lock className="h-3 w-3" />}
              {familyActive ? "Partnyoru yenilə" : "Partnyoru əlavə et"}
            </button>
            {familyActive && isPro && (
              <button
                type="button"
                onClick={() => {
                  const inviteUrl = `${window.location.origin}/register?family=${encodeURIComponent(partnerName || "aile")}`;
                  navigator.clipboard?.writeText(inviteUrl).catch(() => {});
                  setCopiedInvite(true);
                  setTimeout(() => setCopiedInvite(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-3.5 py-1.5 text-xs font-medium text-[#1c1917] hover:border-[#0f5132]/35"
              >
                <Copy className="h-3 w-3 text-[#0f5132]" />
                {copiedInvite ? "Dəvət linki kopyalandı!" : "Dəvət linkini kopyala"}
              </button>
            )}
          </div>
        </form>

        {/* Section 3: Monthly PDF Report & Excel Exports (Pro) */}
        <div className="mt-6 border-t border-[#e6e4dd] pt-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#57534e]">
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#0f5132]" />
              Aylıq PDF Hesabat &amp; Excel İxracı
            </div>
            {!isPro && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-[10px] font-bold text-[#b45309]">
                <Lock className="h-2.5 w-2.5" /> Pro
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleOpenPdf}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0f5132]/30 bg-[#eef6f1] px-4 py-2.5 text-xs font-bold text-[#14532d] transition hover:bg-[#dff0e7]"
          >
            {!isPro ? (
              <Lock className="h-3.5 w-3.5 text-[#b45309]" />
            ) : (
              <FileText className="h-4 w-4 text-[#0f5132]" />
            )}
            Aylıq PDF Maliyyə Hesabatını Hazırla (.pdf)
          </button>

          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => (isPro ? handleExportDebts() : (onClose(), onOpenPricing()))}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2.5 text-xs font-medium text-[#1c1917] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
            >
              {isPro ? (
                <Download className="h-3.5 w-3.5 text-[#0f5132]" />
              ) : (
                <Lock className="h-3 w-3 text-[#b45309]" />
              )}
              Borclar ({debts.length})
            </button>
            <button
              type="button"
              onClick={() => (isPro ? handleExportSubs() : (onClose(), onOpenPricing()))}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2.5 text-xs font-medium text-[#1c1917] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
            >
              {isPro ? (
                <Download className="h-3.5 w-3.5 text-[#0f5132]" />
              ) : (
                <Lock className="h-3 w-3 text-[#b45309]" />
              )}
              Abunəliklər ({subscriptions.length})
            </button>
            <button
              type="button"
              onClick={() => (isPro ? handleExportHistory() : (onClose(), onOpenPricing()))}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3 py-2.5 text-xs font-medium text-[#1c1917] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
            >
              {isPro ? (
                <Download className="h-3.5 w-3.5 text-[#0f5132]" />
              ) : (
                <Lock className="h-3 w-3 text-[#b45309]" />
              )}
              Ödənişlər ({paymentHistory.length})
            </button>
          </div>
        </div>

        {/* Section 4: Full JSON Backup & Restore */}
        <div className="mt-6 border-t border-[#e6e4dd] pt-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#57534e]">
            Tam Ehtiyat Nüsxə (Backup / Bərpa)
          </div>
          <p className="mt-1 text-xs text-[#78716c]">
            Bütün borc, abunəlik, xərc ({transactions.length}) və hədəflərini
            tək fayl kimi saxla və istədiyin cihazda geri yüklə.
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => (isPro ? handleDownloadJson() : (onClose(), onOpenPricing()))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-4 py-2 text-xs font-semibold text-[#0f5132] transition hover:bg-[#dff0e7]"
            >
              {isPro ? <Download className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5 text-[#b45309]" />}
              Ehtiyat nüsxə yüklə (.json)
            </button>
            <input
              ref={backupRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => backupRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-4 py-2 text-xs font-medium text-[#1c1917] transition hover:border-[#c7c3b8]"
            >
              <Upload className="h-3.5 w-3.5" />
              Fayldan bərpa et
            </button>
          </div>
        </div>

        {/* Section 5: Right to Erasure / Irrecoverable Destruction (AR Law 998-IIIQ, Art. 2.1.17 & 9.4) */}
        <div className="mt-6 border-t border-[#e6e4dd] pt-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#be123c]">
            Məlumatların Bərpa Olunmaz Şəkildə Silinməsi (AR Qanunu № 998-IIIQ)
          </div>
          <p className="mt-1 text-xs text-[#78716c]">
            İstənilən vaxt fərdi məlumatların emalı razılığını geri götürə və
            bütün borc, abunəlik, xərc və hesab məlumatlarını bazadan birdəfəlik
            silə bilərsən.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-[#fff1f2] px-4 py-2 text-xs font-semibold text-[#be123c] transition hover:bg-[#ffe4e6]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hesabımı və bütün məlumatlarımı sil
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={deletingAccount}
                  onClick={async () => {
                    setDeletingAccount(true);
                    setErrorMsg(null);
                    try {
                      if (user) {
                        const res = await fetch("/api/auth/account", {
                          method: "DELETE",
                        });
                        if (!res.ok) {
                          const d = await res.json().catch(() => ({}));
                          setErrorMsg(d.error || "Silinərkən xəta baş verdi.");
                          setDeletingAccount(false);
                          return;
                        }
                      }
                      try {
                        localStorage.clear();
                      } catch {
                        // Ignore
                      }
                      window.location.href = "/";
                    } catch {
                      setErrorMsg("Serverlə əlaqə xətası.");
                      setDeletingAccount(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#be123c] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#9f1239] disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingAccount
                    ? "Silinir..."
                    : "Bəli, bərpa olunmaz şəkildə sil"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full border border-[#e6e4dd] px-3.5 py-2 text-xs font-medium text-[#57534e] hover:text-[#111315]"
                >
                  Ləğv et
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
