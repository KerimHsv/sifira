"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BellRing, CheckCircle2, Play } from "lucide-react";
import ProductTrailerModal from "@/components/ProductTrailerModal";

const BANK_STRIP = [
  "Kapital Bank",
  "ABB",
  "LeoBank",
  "Unibank",
  "Paşa Bank",
  "Bank Respublika",
];

const HERO_KPI = [
  { value: "1 / 5 / 10 ₼", label: "Xırda yığım seçimi" },
  { value: "0 ₼", label: "Tam pulsuz başlanğıc" },
  { value: "6+ Bank", label: "Yerli banklarla uyğun" },
];

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      videoRef.current
    ) {
      videoRef.current.pause();
    }
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#f7f6f2] pt-28 pb-8 sm:pt-32"
    >
      {/* Warm Editorial Bank Ambient Canvas (Mercury / Monarch aesthetic) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[560px] w-[720px]"
        style={{
          background:
            "radial-gradient(ellipse at 65% 30%, rgba(15,81,50,0.08) 0%, transparent 68%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[420px] w-[620px]"
        style={{
          background:
            "radial-gradient(ellipse at 25% 75%, rgba(180,83,9,0.06) 0%, transparent 68%)",
        }}
      />

      {/* Supahero Asymmetric Above-the-Fold Grid */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Copy + Dual CTA + 3-KPI Strip */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#dcd9cf] bg-[#f2f0ea] py-1.5 pr-4 pl-2 backdrop-blur-md"
          >
            <div className="flex">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-5 w-5 rounded-full border-2 border-[#08130f]"
                  style={{
                    background: "linear-gradient(135deg, #10b981, #047857)",
                    marginLeft: i === 0 ? 0 : "-7px",
                  }}
                />
              ))}
            </div>
            <span className="text-xs text-[#44403c]">
              Azərbaycan üçün{" "}
              <strong className="font-semibold text-[#111315]">
                ağıllı borc sıfırlama
              </strong>
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "clamp(2.6rem, 5.2vw, 4.35rem)",
              lineHeight: 1.03,
              letterSpacing: "-0.032em",
            }}
            className="mt-5 font-medium text-[#111315]"
          >
            Borclarını
            <br />
            <em
              style={{
                fontFamily: "'Instrument Serif', Georgia, serif",
                fontStyle: "italic",
                fontWeight: 400,
              }}
              className="pr-1 text-[#0f5132]"
            >
              Sıfıra
            </em>{" "}
            Endir
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 max-w-md text-[15.5px] leading-relaxed text-[#44403c]"
          >
            Alış-veriş xırdalarını AZN ilə yuvarlaqlaşdır, işlətmədiyin
            abunəlikləri dayandır və kreditlərini aylar əvvəl bağla.
          </motion.p>

          {/* Supahero Dual CTA (Max 2 actions) + Micro-Trust */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-[#0f5132] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(16,185,129,0.7)] transition hover:bg-[#0b3d26]"
            >
              İndi pulsuz başla
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setTrailerOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#dcd9cf] bg-white px-5 py-3.5 text-sm font-semibold text-[#111315] shadow-xs transition hover:border-[#0f5132]/40 hover:bg-[#eef6f1]"
            >
              <Play className="h-4 w-4 fill-[#0f5132] text-[#0f5132]" />
              Necə işləyir? (Treyler)
            </button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.52 }}
            className="mt-3 text-xs text-[#57534e]"
          >
            Bank şifrəsi tələb olunmur · 0 ₼ · CSV və əllə daxiletmə
          </motion.p>

          {/* Nova Wallet Style 3-KPI Strip */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 grid max-w-md grid-cols-3 gap-4 border-t border-[#e6e4dd] pt-5"
          >
            {HERO_KPI.map((kpi) => (
              <div key={kpi.label}>
                <div
                  style={{ fontVariantNumeric: "tabular-nums" }}
                  className="text-base font-bold text-[#111315] sm:text-lg"
                >
                  {kpi.value}
                </div>
                <div className="mt-0.5 text-[11px] text-[#57534e]">
                  {kpi.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right: Supahero Glowing Product Window (Wope / Superlist style) */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative lg:col-span-6"
        >
          {/* Single subtle emerald backlight behind product frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-[32px] opacity-60 blur-2xl"
            style={{
              background:
                "radial-gradient(circle at 60% 30%, rgba(16,185,129,0.22), transparent 65%)",
            }}
          />

          <div className="relative overflow-hidden rounded-[26px] border border-[#dcd9cf] bg-white p-5 shadow-[0_24px_60px_-15px_rgba(17,19,21,0.12)]">
            {/* Window Top Bar */}
            <div className="flex items-center justify-between border-b border-[#e6e4dd] pb-3.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#dcd9cf]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#dcd9cf]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#0f5132]/70" />
              </div>
              <span
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="text-[10.5px] uppercase tracking-[0.14em] text-[#57534e]"
              >
                sifira.az / icmal
              </span>
              <span className="rounded-full bg-[#e8f4ee] px-2 py-0.5 text-[10px] font-semibold text-[#0f5132]">
                Canlı Demo
              </span>
            </div>

            {/* Balance & 3D Coin Accent */}
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#e6e4dd] bg-white/[0.03] p-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-[#57534e]">
                  Ümumi Kredit & Taksit Qalığı
                </div>
                <div
                  style={{ fontVariantNumeric: "tabular-nums" }}
                  className="mt-1 text-2xl font-bold text-[#111315] sm:text-3xl"
                >
                  15 270,00 ₼
                </div>
                <div className="mt-1 inline-flex items-center gap-1 text-xs text-[#0f5132]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Ağıllı planla 7 ay daha tez bitir
                </div>
              </div>
              <img
                src="/icons/3d/money-bag.png"
                alt=""
                aria-hidden="true"
                width={64}
                height={64}
                className="h-16 w-16 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_12px_20px_rgba(16,185,129,0.28)]"
              />
            </div>

            {/* Live Round-up Feed */}
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between rounded-xl border border-[#eceae3] bg-white/[0.02] px-3.5 py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-[#111315]">
                    Bravo Supermarket
                  </div>
                  <div className="text-[11px] text-[#57534e]">
                    24,30 ₼ → 25,00 ₼ pilləsi
                  </div>
                </div>
                <span
                  style={{ fontVariantNumeric: "tabular-nums" }}
                  className="rounded-full bg-[#e8f4ee] px-2.5 py-1 font-semibold text-[#0f5132]"
                >
                  +0,70 ₼
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#eceae3] bg-white/[0.02] px-3.5 py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-[#111315]">
                    Wolt Çatdırılma
                  </div>
                  <div className="text-[11px] text-[#57534e]">
                    17,20 ₼ → 20,00 ₼ pilləsi
                  </div>
                </div>
                <span
                  style={{ fontVariantNumeric: "tabular-nums" }}
                  className="rounded-full bg-[#e8f4ee] px-2.5 py-1 font-semibold text-[#0f5132]"
                >
                  +2,80 ₼
                </span>
              </div>
            </div>

            {/* Upcoming Subscription Alert Strip */}
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-amber-500/25 bg-[#fef9e7] px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-[#92400e]">
                <BellRing className="h-4 w-4 shrink-0 text-[#b45309]" />
                <span>
                  <strong className="text-[#111315]">ChatGPT Plus</strong> · 2 gün
                  qaldı (34,00 ₼)
                </span>
              </div>
              <Link
                href="/app"
                className="shrink-0 rounded-full bg-[#fef3c7] px-2.5 py-1 text-[11px] font-semibold text-[#92400e] transition hover:bg-amber-400/30"
              >
                Dayandır
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Better Stack / Wope Monochrome Compatibility Strip at Bottom Fold */}
      <div className="relative z-10 mx-auto mt-10 w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e6e4dd] pt-5">
          <span
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
            className="text-[10.5px] uppercase tracking-[0.14em] text-[#78716c]"
          >
            YERLİ BANK ÇIXARIŞLARI İLƏ UYĞUN
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {BANK_STRIP.map((bank) => (
              <span
                key={bank}
                className="text-xs font-medium tracking-tight text-[#57534e]/80"
              >
                {bank}
              </span>
            ))}
          </div>
        </div>
      </div>
      <ProductTrailerModal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        ctaHref="/register"
        ctaLabel="İndi pulsuz başla →"
      />
    </section>
  );
}
