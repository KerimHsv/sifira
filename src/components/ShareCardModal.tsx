"use client";

import React, { useState } from "react";
import { Download, Eye, EyeOff, Share2, X } from "lucide-react";
import { DebtFreeDateResult, HealthScoreResult } from "@/lib/insights";
import { formatAZN } from "@/lib/finance";

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  userName?: string;
  health: HealthScoreResult;
  debtFree: DebtFreeDateResult;
  monthsSaved: number;
  interestSaved: number;
  completedChallenges: number;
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
}: ShareCardModalProps) {
  const [hideMoney, setHideMoney] = useState(true);

  if (!open) return null;

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    const w = 1080;
    const h = 1350;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#05070c");
    bg.addColorStop(0.55, "#071814");
    bg.addColorStop(1, "#05070c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle emerald glow
    const glow = ctx.createRadialGradient(w * 0.72, h * 0.25, 40, w * 0.72, h * 0.25, 480);
    glow.addColorStop(0, "rgba(16,185,129,0.28)");
    glow.addColorStop(1, "rgba(16,185,129,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Outer frame
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, w - 112, h - 112);

    // Brand header
    ctx.fillStyle = "#34d399";
    ctx.font = "600 28px Inter, sans-serif";
    ctx.fillText("SIFIRA · MALİYYƏ HESABATIM", 110, 150);

    if (userName) {
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "500 28px Inter, sans-serif";
      ctx.fillText(userName, 110, 198);
    }

    // Score section
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "500 30px Inter, sans-serif";
    ctx.fillText("MALİYYƏ SAĞLAMLIQ BALIM", 110, 320);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 148px Inter, sans-serif";
    ctx.fillText(`${health.score}`, 106, 470);

    ctx.fillStyle = health.color;
    ctx.font = "700 44px Inter, sans-serif";
    ctx.fillText(`/ 100 · ${health.tier} Səviyyə`, 320, 455);

    // Divider
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 560);
    ctx.lineTo(w - 110, 560);
    ctx.stroke();

    // Debt-free date
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "500 28px Inter, sans-serif";
    ctx.fillText("TAM BORCSUZ OLACAĞIM GÜN", 110, 650);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "700 68px Inter, sans-serif";
    ctx.fillText(debtFree.formattedDate, 110, 740);

    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "500 34px Inter, sans-serif";
    ctx.fillText(
      debtFree.isDebtFree
        ? "Artıq borcsuz həyat!"
        : `Sifira planı ilə ${monthsSaved} ay daha tez bitir`,
      110,
      805
    );

    // Extra metrics
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(110, 880, w - 220, 190);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 42px Inter, sans-serif";
    ctx.fillText(
      hideMoney
        ? `${monthsSaved} ay daha tez azadlıq 🚀`
        : `${formatAZN(interestSaved)} faiz cibimdə qalır`,
      150,
      960
    );
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 30px Inter, sans-serif";
    ctx.fillText(
      `Tamamlanan həftəlik qənaət çəllencləri: ${completedChallenges}`,
      150,
      1025
    );

    // Footer
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = "500 26px Inter, sans-serif";
    ctx.fillText("sifira.az — Borcunu sıfıra endir", 110, h - 115);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "sifira-hesabat-kartim.png";
    a.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Paylaşılacaq Sifira Hesabat Kartı"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-[28px] border border-white/15 bg-[#0a0f18] p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-bold text-white">
              Paylaşılacaq Hesabat Kartın
            </h2>
          </div>
          <button
            type="button"
            aria-label="Bağla"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Visual Preview Card */}
        <div
          className="relative overflow-hidden rounded-3xl border border-emerald-500/30 p-6"
          style={{
            background:
              "radial-gradient(circle at 80% 20%, rgba(16,185,129,0.24), transparent 55%), linear-gradient(145deg, #05070c, #071915, #05070c)",
          }}
        >
          <div className="flex items-center justify-between">
            <span
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
              className="text-[10.5px] uppercase tracking-[0.16em] text-emerald-400"
            >
              SİFİRA · 2026 XÜLASƏM
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {health.tier}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-5xl font-black text-white">
              {health.score}
            </span>
            <span className="text-sm font-semibold text-slate-400">/ 100 bal</span>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Tam Borcsuz Olacağım Gün
            </div>
            <div className="mt-1 text-2xl font-bold text-emerald-300">
              {debtFree.formattedDate}
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {hideMoney
                ? `Sifira planı ilə ${monthsSaved} ay daha tez borcdan qurtuluram!`
                : `Sifira ilə ${monthsSaved} ay tez bitir və ${formatAZN(interestSaved)} faiz cibimdə qalır!`}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between text-[11px] text-slate-400">
            <span>{userName || "Sifira İstifadəçisi"}</span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              sifira.az
            </span>
          </div>
        </div>

        {/* Privacy toggle + Download PNG */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#05070c] px-3.5 py-2.5 text-xs">
          <span className="flex items-center gap-2 text-slate-300">
            {hideMoney ? (
              <EyeOff className="h-4 w-4 text-emerald-400" />
            ) : (
              <Eye className="h-4 w-4 text-amber-400" />
            )}
            Məbləğləri gizlət (Story üçün)
          </span>
          <button
            type="button"
            onClick={() => setHideMoney((v) => !v)}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
              hideMoney
                ? "bg-emerald-500 text-[#05070c]"
                : "bg-white/10 text-slate-300"
            }`}
          >
            {hideMoney ? "Gizlidir" : "Görünür"}
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 py-3 text-sm font-semibold text-[#05070c] transition hover:bg-emerald-400"
        >
          <Download className="h-4 w-4" />
          Şəkil kimi yüklə (.png)
        </button>
      </div>
    </div>
  );
}
