"use client";

import React, { useMemo, useState } from "react";
import { Download, Eye, EyeOff, Receipt, Share2, Trophy, X } from "lucide-react";
import { DebtFreeDateResult, HealthScoreResult } from "@/lib/insights";
import { formatAZN } from "@/lib/finance";
import { Transaction } from "@/lib/types";

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  userName?: string;
  health: HealthScoreResult;
  debtFree: DebtFreeDateResult;
  monthsSaved: number;
  interestSaved: number;
  completedChallenges: number;
  transactions: Transaction[];
}

export default function ShareCardModal({
  open,
  onClose,
  userName,
  health,
  debtFree,
  monthsSaved,
  interestSaved,
  completedChallenges,
  transactions,
}: ShareCardModalProps) {
  const [cardMode, setCardMode] = useState<"receipt" | "score">("receipt");
  const [hideMoney, setHideMoney] = useState(true);

  const receiptStats = useMemo(() => {
    const coffee = transactions
      .filter((t) => t.category === "Kafe")
      .reduce((s, t) => s + t.amount, 0);
    const food = transactions
      .filter((t) => t.category === "Yemək")
      .reduce((s, t) => s + t.amount, 0);
    const taxi = transactions
      .filter((t) => t.category === "Nəqliyyat")
      .reduce((s, t) => s + t.amount, 0);
    const shopping = transactions
      .filter((t) => t.category === "Alış-veriş" || t.category === "Əyləncə")
      .reduce((s, t) => s + t.amount, 0);

    const guiltyTotal = coffee + food + taxi + shopping;
    const cupEquiv = Math.max(1, Math.round(guiltyTotal / 6.5));
    const roastLine =
      guiltyTotal >= 120
        ? "Kuryerlər artıq evinin kodunu səndən yaxşı bilir 😅"
        : guiltyTotal >= 50
        ? "Kofe və Wolt-a tökülən pulla həftəsonu Qəbələyə getmək olardı 🔥"
        : "Təəccüblüdür, bu ay cibinə xeyli yazığın gəlib! 👏";

    return { coffee, food, taxi, shopping, guiltyTotal, cupEquiv, roastLine };
  }, [transactions]);

  if (!open) return null;

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    const w = 1080;
    const h = 1350;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (cardMode === "receipt") {
      // Crisp Thermal Paper Receipt aesthetic for TikTok / Close Friends
      ctx.fillStyle = "#f7f6f2";
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(110, 90, w - 220, h - 180);
      ctx.strokeStyle = "#dcd9cf";
      ctx.lineWidth = 3;
      ctx.strokeRect(110, 90, w - 220, h - 180);

      ctx.fillStyle = "#0f5132";
      ctx.font = "700 32px monospace";
      ctx.fillText("SİFİRA · WOLT & KOFE GÜNAH ÇEKİ", 170, 190);

      ctx.fillStyle = "#78716c";
      ctx.font = "500 24px monospace";
      ctx.fillText(
        `MÜŞTƏRİ: ${(userName || "ANONİM").toUpperCase()}  ·  BORCSUZ STATİSTİKA`,
        170,
        245
      );

      ctx.strokeStyle = "#dcd9cf";
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(170, 290);
      ctx.lineTo(w - 170, 290);
      ctx.stroke();
      ctx.setLineDash([]);

      const rows = [
        ["KAFE & KOFE", formatAZN(receiptStats.coffee)],
        ["WOLT & YEMƏK", formatAZN(receiptStats.food)],
        ["TAKSİ / NƏQLİYYAT", formatAZN(receiptStats.taxi)],
        ["ALIŞ-VERİŞ & ƏYLƏNCƏ", formatAZN(receiptStats.shopping)],
      ];

      let y = 380;
      rows.forEach(([label, val]) => {
        ctx.fillStyle = "#44403c";
        ctx.font = "600 32px monospace";
        ctx.fillText(label, 170, y);
        ctx.fillStyle = "#111315";
        ctx.font = "700 34px monospace";
        ctx.fillText(hideMoney ? "••• ₼" : val, w - 350, y);
        y += 88;
      });

      ctx.strokeStyle = "#111315";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(170, y + 10);
      ctx.lineTo(w - 170, y + 10);
      ctx.stroke();

      ctx.fillStyle = "#111315";
      ctx.font = "800 40px monospace";
      ctx.fillText("CƏMİ KEFLİ XƏRC:", 170, y + 86);
      ctx.fillStyle = "#0f5132";
      ctx.fillText(
        hideMoney ? `${receiptStats.cupEquiv} fincan kofe!` : formatAZN(receiptStats.guiltyTotal),
        170,
        y + 150
      );

      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(170, y + 205, w - 340, 140);
      ctx.fillStyle = "#92400e";
      ctx.font = "700 28px Inter, sans-serif";
      ctx.fillText("🔥 SİFİRA AI DİAQNOZU:", 200, y + 255);
      ctx.fillStyle = "#111315";
      ctx.font = "600 26px Inter, sans-serif";
      ctx.fillText(receiptStats.roastLine.slice(0, 48), 200, y + 305);

      ctx.fillStyle = "#78716c";
      ctx.font = "600 24px monospace";
      ctx.fillText("sifira.vercel.app  ·  Sən də öz çekini yoxla!", 170, h - 140);

      const link = document.createElement("a");
      link.download = "sifira-gunah-ceki.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      return;
    }

    // Score card PNG (dark emerald heritage card)
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#051a11");
    bg.addColorStop(0.55, "#0f5132");
    bg.addColorStop(1, "#051a11");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, w - 112, h - 112);

    ctx.fillStyle = "#a7f3d0";
    ctx.font = "600 28px Inter, sans-serif";
    ctx.fillText("SIFIRA · MALİYYƏ HESABATIM", 110, 150);

    if (userName) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.font = "500 28px Inter, sans-serif";
      ctx.fillText(userName, 110, 198);
    }

    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = "500 30px Inter, sans-serif";
    ctx.fillText("MALİYYƏ SAĞLAMLIQ BALIM", 110, 320);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 148px Inter, sans-serif";
    ctx.fillText(`${health.score}`, 106, 470);

    ctx.fillStyle = "#fde68a";
    ctx.font = "700 44px Inter, sans-serif";
    ctx.fillText(`/ 100 · ${health.tier} Səviyyə`, 320, 455);

    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = "500 30px Inter, sans-serif";
    ctx.fillText("TAM BORCSUZ OLACAĞIM GÜN", 110, 640);

    ctx.fillStyle = "#a7f3d0";
    ctx.font = "800 66px Inter, sans-serif";
    ctx.fillText(debtFree.formattedDate, 110, 725);

    ctx.fillStyle = "#ffffff";
    ctx.font = "600 34px Inter, sans-serif";
    ctx.fillText(
      `Sifira ilə ${monthsSaved} ay daha tez · ${
        hideMoney ? "Məbləğ gizlidir" : `${formatAZN(interestSaved)} faiz qənaəti`
      }`,
      110,
      800
    );

    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = "500 26px Inter, sans-serif";
    ctx.fillText(
      `Həftəlik çəllenclər: ${completedChallenges} tamamlanıb  ·  sifira.vercel.app`,
      110,
      h - 120
    );

    const link = document.createElement("a");
    link.download = "sifira-hesabat-kartim.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Paylaşım Kartı"
    >
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[28px] border border-[#dcd9cf] bg-white p-5 text-[#111315] shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Bağla"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e4dd] bg-[#f7f6f2] text-[#57534e] hover:text-[#111315]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 pr-8">
          <Share2 className="h-4 w-4 text-[#0f5132]" />
          <h2 className="text-base font-bold text-[#111315]">
            Paylaşılacaq Kartın (Story / TikTok)
          </h2>
        </div>

        {/* Mode Switcher: Viral Receipt vs Score Card */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setCardMode("receipt")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              cardMode === "receipt"
                ? "bg-[#0f5132] text-white"
                : "text-[#57534e] hover:text-[#111315]"
            }`}
          >
            <Receipt className="h-3.5 w-3.5" />
            Günah Çeki 🔥
          </button>
          <button
            type="button"
            onClick={() => setCardMode("score")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              cardMode === "score"
                ? "bg-[#0f5132] text-white"
                : "text-[#57534e] hover:text-[#111315]"
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Sağlamlıq Balım
          </button>
        </div>

        {/* Preview Card */}
        {cardMode === "receipt" ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#c7c3b8] bg-[#faf9f5] p-5 font-mono text-xs text-[#111315]">
            <div className="flex items-center justify-between border-b border-dashed border-[#d6d3c9] pb-3">
              <span className="font-bold text-[#0f5132]">
                SİFİRA · GÜNAH ÇEKİ
              </span>
              <span className="text-[10px] text-[#78716c]">0 BORC RƏQƏMİ</span>
            </div>
            <div className="mt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#57534e]">Kafe &amp; Kofe</span>
                <span className="font-bold">
                  {hideMoney ? "••• ₼" : formatAZN(receiptStats.coffee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534e]">Wolt &amp; Yemək</span>
                <span className="font-bold">
                  {hideMoney ? "••• ₼" : formatAZN(receiptStats.food)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534e]">Taksi / Nəqliyyat</span>
                <span className="font-bold">
                  {hideMoney ? "••• ₼" : formatAZN(receiptStats.taxi)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534e]">Alış-veriş &amp; Əyləncə</span>
                <span className="font-bold">
                  {hideMoney ? "••• ₼" : formatAZN(receiptStats.shopping)}
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between border-t border-[#111315] pt-3">
              <span className="font-bold">CƏMİ KEFLİ XƏRC</span>
              <span className="text-base font-extrabold text-[#0f5132]">
                {hideMoney
                  ? `${receiptStats.cupEquiv} fincan kofe`
                  : formatAZN(receiptStats.guiltyTotal)}
              </span>
            </div>
            <div className="mt-3 rounded-xl bg-[#fef3c7] p-3 font-sans text-xs text-[#78350f]">
              <strong>🔥 AI Diaqnozu:</strong> {receiptStats.roastLine}
            </div>
            <p className="mt-3 text-center text-[10px] text-[#78716c]">
              sifira.vercel.app · Close Friends &amp; TikTok üçün
            </p>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#062417] via-[#0f5132] to-[#062417] p-5 text-white">
            <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-200">
              <span>SİFİRA · 2026 XÜLASƏM</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5">
                {health.tier}
              </span>
            </div>
            <div className="mt-4">
              <span className="text-[11px] text-emerald-100/75">
                Maliyyə Sağlamlıq Balım
              </span>
              <div className="text-4xl font-extrabold">
                {health.score}{" "}
                <span className="text-base font-semibold text-amber-200">
                  / 100 bal
                </span>
              </div>
            </div>
            <div className="mt-4 border-t border-white/15 pt-3">
              <span className="text-[11px] text-emerald-100/75">
                Tam Borcsuz Olacağım Gün
              </span>
              <div className="text-lg font-bold text-emerald-200">
                {debtFree.formattedDate}
              </div>
              <p className="mt-1 text-xs text-white/80">
                Sifira ilə {monthsSaved} ay daha tez ·{" "}
                {hideMoney ? "Məbləğ gizlidir" : `${formatAZN(interestSaved)} qənaət`}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between text-[11px] text-emerald-100/70">
              <span>{userName || "Sifira İstifadəçisi"}</span>
              <span>sifira.vercel.app</span>
            </div>
          </div>
        )}

        {/* Privacy Toggle + Download */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-[#e6e4dd] bg-[#f7f6f2] px-3.5 py-2.5 text-xs">
          <span className="font-medium text-[#44403c]">
            Məbləğləri gizlət (Story üçün)
          </span>
          <button
            type="button"
            onClick={() => setHideMoney((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#111315] ring-1 ring-[#dcd9cf]"
          >
            {hideMoney ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-[#0f5132]" /> Gizlidir
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-[#57534e]" /> Açıqdır
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f5132] py-3 text-xs font-bold text-white transition hover:bg-[#0b3d26]"
        >
          <Download className="h-4 w-4" />
          Şəkil kimi yüklə (.png)
        </button>
      </div>
    </div>
  );
}
