"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Maximize2,
  MessageSquareText,
  Minimize2,
  Printer,
  Sparkles,
  TrendingDown,
  X,
} from "lucide-react";

interface SlideMeta {
  id: number;
  tag: string;
  shortTitle: string;
  speakerNote: string;
}

const SLIDES: SlideMeta[] = [
  {
    id: 1,
    tag: "01 · NƏ EDİRİK?",
    shortTitle: "Giriş",
    speakerNote:
      "2 cümləlik giriş (startupskill.me): 'Sifira — Azərbaycanlıların bütün bank kreditlərini, taksit kartlarını və gizli xərclərini bir ekranda toplayıb ən az faizlə sıfıra endirən ağıllı maliyyə köməkçisidir. Məsələn, Bakıda 1,400 ₼ maaş alan istifadəçi yalnız xırda yığım və 17.5% ƏDV Geri Al keşbekini yönəltməklə kreditini 9 ay daha tez bitirir və 840 ₼ faiz udur.'",
  },
  {
    id: 2,
    tag: "02 · PROBLEM",
    shortTitle: "Problem",
    speakerNote:
      "Hər kəsin cibində 2-3 bank kartı var: Birbank taksit, TamKart, LeoBank, üstəlik dost-qohum borcu və USD abunəliklər. Hər bank yalnız öz tətbiqini göstərir — ümumi mənzərə, 'bu gün nə qədər xərcləyə bilərəm' cavabı və hansı borcu əvvəl bağlamaq planı yoxdur.",
  },
  {
    id: 3,
    tag: "03 · UNİKAL İNSAYT",
    shortTitle: "İnsayt",
    speakerNote:
      "Ən vacib slayd! Banklar sənin borcunu tez bitirməyini istəmir — onlar faizdən qazanır. Sifira isə 100% istifadəçinin tərəfindədir və bahalı bank API-si gözləmədən 0 ₼-lıq Avto-Kart + 17.5% ƏDV Geri Al + 4 saniyəlik gündəlik alışqanlıqla bu gün işləyir.",
  },
  {
    id: 4,
    tag: "04 · HƏLL & CANLI DEMO",
    shortTitle: "Canlı Demo",
    speakerNote:
      "İnvestora danışmaq yerinə göstər! Sürgünü sağa çək və göstər ki, ayda cəmi +50 ₼ əlavə + 35 ₼ ƏDV keşbeki ilə 15,270 ₼ borc neçə ay tez bitir və nə qədər faiz cibdə qalır.",
  },
  {
    id: 5,
    tag: "05 · TRAKSİYA & DOĞRULAMA",
    shortTitle: "Traksiya",
    speakerNote:
      "Radikal dürüstlük (startupskill.me protokolu): Biz '100 min istifadəçimiz var' uydurmuruq. Real faktları deyirik: 0 ₼ büdcə ilə canlı məhsul (PostgreSQL + Google OAuth + Epoint/Payriff + PWA), 3 raundluq 6-persona MiroFish simulyasiyasında 5.4 → 7.85/10 artım və 100 Bakı beta istifadəçisinə tam hazırıq.",
  },
  {
    id: 6,
    tag: "06 · BİZNES MODELİ",
    shortTitle: "Gəlir Modeli",
    speakerNote:
      "Sadə və şəffaf: 0 reklam, 14 gün kartsız pulsuz sınaq, sonra 4.99 ₼/ay və ya 49.99 ₼ ömürlük. Kommunallar tam pulsuzdur. 2-ci gəlir qatı: yüksək faizli kreditləri daha ucuz banka yönəldən B2B refinansman komissiyası.",
  },
  {
    id: 7,
    tag: "07 · BAZAR HƏCMİ",
    shortTitle: "Bazar",
    speakerNote:
      "Azərbaycanda 2.5M+ aktiv kredit və taksit kartı var. İlk hədəfimiz Bakı və böyük şəhərlərdəki 450,000+ rəqəmsal maaşlı gəncdir. Bunun cəmi 3%-ni (15,000 ödənişli istifadəçi) əldə etmək ~900,000 ₼ illik gəlir (ARR) deməkdir — üstəlik Gürcüstan və Özbəkistan eyni taksit mədəniyyətinə malikdir.",
  },
  {
    id: 8,
    tag: "08 · RƏQABƏT ÜSTÜNLÜYÜ",
    shortTitle: "Rəqabət",
    speakerNote:
      "Xarici tətbiqlər (YNAB, Ditch) AZN, 0% taksit, 17.5% ƏDV Geri Al, Qızıl-Lombard və Dost borcunu tanımır. Bank tətbiqləri isə rəqib bankı göstərmir. Sifira bu boşluqda təkdir.",
  },
  {
    id: 9,
    tag: "09 · 12 AYLIQ YOL XƏRİTƏSİ",
    shortTitle: "Yol Xəritəsi",
    speakerNote:
      "Aydın 4 mərhələ: Q1 — 100 Bakı beta istifadəçisi + viral 'Wolt & Kofe Günah Çeki' böyüməsi; Q2 — Epoint/Payriff ödəniş aktivasiyası + 500 ödənişli; Q3 — Open Banking & Bank Refinansman tərəfdaşlığı; Q4 — Gürcüstan / Özbəkistan bazarına çıxış.",
  },
  {
    id: 10,
    tag: "10 · TƏKLİF & ƏLAQƏ",
    shortTitle: "Təklif",
    speakerNote:
      "Pre-Seed / İnkubasiya (SABAH.HUB, IDDA, Mələk İnvestor): 25,000 – 50,000 ₼ investisiya və ya inkubasiya dəstəyi axtarırıq. Pul 40% istifadəçi böyüməsinə, 35% Open Banking/mobil tətbiqə, 25% hüquqi/ödəniş infrastrukturuna yönəlir. Gəlin canlı demoya birlikdə baxaq!",
  },
];

export default function PitchDeckPage() {
  const [current, setCurrent] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  // Interactive Slide 4 live demo state
  const [demoExtra, setDemoExtra] = useState(85);
  const [demoEdv, setDemoEdv] = useState(40);

  const demoStats = useMemo(() => {
    const baseMonths = 28;
    const baseInterest = 2480;
    const totalBoost = demoExtra + demoEdv;
    const savedMonths = Math.min(16, Math.round(totalBoost / 14));
    const newMonths = Math.max(10, baseMonths - savedMonths);
    const savedInterest = Math.min(1720, Math.round(totalBoost * 8.2));
    return { baseMonths, newMonths, savedMonths, baseInterest, savedInterest };
  }, [demoExtra, demoEdv]);

  const goNext = useCallback(() => {
    setCurrent((c) => Math.min(SLIDES.length - 1, c + 1));
  }, []);

  const goPrev = useCallback(() => {
    setCurrent((c) => Math.max(0, c - 1));
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === "n") {
        setShowNotes((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, toggleFullscreen]);

  // Touch swipe support
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0]?.clientX ?? null);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    if (dx < -50) goNext();
    if (dx > 50) goPrev();
    setTouchStartX(null);
  };

  const activeSlide = SLIDES[current];
  const progressPct = ((current + 1) / SLIDES.length) * 100;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-screen flex-col overflow-hidden bg-[#f7f6f2] text-[#111315] selection:bg-[#0f5132]/15"
    >
      <style jsx global>{`
        @keyframes pitchFadeUp {
          0% {
            opacity: 0;
            transform: translateY(22px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pitchScaleIn {
          0% {
            opacity: 0;
            transform: scale(0.95);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes pitchFloat {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-7px);
          }
        }
        .anim-up-1 {
          animation: pitchFadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .anim-up-2 {
          animation: pitchFadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.1s both;
        }
        .anim-up-3 {
          animation: pitchFadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
        }
        .anim-up-4 {
          animation: pitchFadeUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both;
        }
        .anim-scale {
          animation: pitchScaleIn 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.12s both;
        }
        .anim-float {
          animation: pitchFloat 4.5s ease-in-out infinite;
        }
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: #f7f6f2 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

      {/* Top Progress Hairline */}
      <div className="no-print fixed top-0 left-0 right-0 z-50 h-1 bg-[#e6e4dd]">
        <div
          className="h-full bg-gradient-to-r from-[#0f5132] to-[#b45309] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Top Navigation Bar */}
      <header className="no-print relative z-40 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-5 pb-2 sm:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#e6e4dd] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111315] shadow-xs transition hover:border-[#0f5132]/40"
          >
            <span className="h-2 w-2 rounded-full bg-[#0f5132]" />
            Sifira
            <span className="font-normal text-[#78716c]">· Pitch Deck 2026</span>
          </Link>
          <span className="hidden rounded-full bg-[#eef6f1] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0f5132] sm:inline-block">
            {activeSlide.tag}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            title="Spiker qeydləri / 2-dəq çıxış mətni (N)"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              showNotes
                ? "border-[#0f5132] bg-[#0f5132] text-white"
                : "border-[#e6e4dd] bg-white text-[#44403c] hover:border-[#0f5132]/40"
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Çıxış mətni</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title="PDF kimi yadda saxla"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-white px-3 py-1.5 text-xs font-semibold text-[#44403c] transition hover:border-[#0f5132]/40"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Tam ekran (F)"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e4dd] bg-white text-[#44403c] transition hover:border-[#0f5132]/40"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>

          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
          >
            Canlı Tətbiq
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </header>

      {/* Main Slide Canvas */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-4 sm:px-8">
        <div
          key={current}
          className="relative w-full overflow-hidden rounded-[32px] border border-[#e6e4dd] bg-white p-6 shadow-[0_24px_60px_rgba(17,19,21,0.06)] sm:p-10 lg:min-h-[540px] lg:p-12"
        >
          {/* Ambient Soft Radial Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-40 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(15,81,50,0.22), transparent 70%)",
            }}
          />

          {/* ==================== SLIDE 1: COVER + WHAT YOU DO ==================== */}
          {current === 0 && (
            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <div className="anim-up-1 inline-flex items-center gap-2 rounded-full border border-[#0f5132]/25 bg-[#eef6f1] px-3.5 py-1 text-xs font-semibold text-[#0f5132]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Azərbaycanın İlk Borc Azadlığı Platforması
                </div>
                <h1 className="anim-up-2 text-3xl font-extrabold tracking-tight text-[#111315] sm:text-5xl sm:leading-[1.08]">
                  Taksit və kreditlərini{" "}
                  <span className="font-serif font-normal italic text-[#0f5132]">
                    sıfıra endir.
                  </span>
                </h1>
                <p className="anim-up-3 text-sm leading-relaxed text-[#44403c] sm:text-base">
                  <strong>Sifira</strong> — Azərbaycanlıların bütün bank
                  kreditlərini, taksit kartlarını və xərclərini bir ekranda
                  toplayıb ən az faizlə bağlayan ağıllı maliyyə köməkçisidir.
                </p>
                <div className="anim-up-4 rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#0f5132]">
                    Real Bakı Nümunəsi
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#111315] sm:text-sm">
                    1,400 ₼ maaşlı ofis işçisi yalnız xırda yığım və{" "}
                    <strong>17.5% ƏDV Geri Al</strong> keşbekini yönəltməklə
                    kreditini <strong>9 ay daha tez</strong> bitirir və{" "}
                    <strong className="text-[#b45309]">840 ₼ faiz</strong>{" "}
                    cibində saxlayır.
                  </p>
                </div>
              </div>

              <div className="anim-scale relative lg:col-span-6">
                <div className="overflow-hidden rounded-[26px] border border-[#e6e4dd] bg-[#f7f6f2] shadow-lg">
                  <img
                    src="/pitch/hero-freedom.jpg"
                    alt="Sifira maliyyə azadlığı vizualı"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="anim-float absolute -bottom-4 -left-3 hidden items-center gap-2.5 rounded-2xl border border-[#e6e4dd] bg-white/95 px-4 py-2.5 shadow-xl backdrop-blur sm:flex">
                  <img
                    src="/icons/3d/target.png"
                    alt=""
                    className="h-9 w-9 object-contain"
                  />
                  <div>
                    <div className="text-[10px] font-semibold text-[#78716c]">
                      CANLI MƏHSUL
                    </div>
                    <div className="text-xs font-bold text-[#0f5132]">
                      sifira.vercel.app
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 2: THE PROBLEM ==================== */}
          {current === 1 && (
            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#be123c]">
                  02 · PROBLEM (İLKİN ŞƏRTLƏR)
                </span>
                <h2 className="anim-up-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Cibdə 3 bank kartı, amma{" "}
                  <span className="text-[#be123c]">vahid mənzərə yoxdur.</span>
                </h2>
                <div className="anim-up-3 space-y-3">
                  {[
                    {
                      title: "Dağınıq bank və taksitlər",
                      desc: "Birbank 0% taksit, TamKart, ABB nağd kredit, LeoBank — hər biri ayrı tətbiqdədir, ayın sonunda ödəniş günü qarışır.",
                    },
                    {
                      title: "Gizli faiz və cərimə tələsi",
                      desc: "0% güzəşt müddətini 1 gün ötürən və ya hibrid kartdan P2P edən müştəri 24–28% illik faizə düşür.",
                    },
                    {
                      title: "Görünməz sızmalar + Dost borcları",
                      desc: "USD/EUR abunəliklər, gündəlik Wolt/Bolt xərcləri və qohum-dost borcları heç bir bank tətbiqində görünmür.",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3.5"
                    >
                      <p className="text-sm font-bold text-[#111315]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#57534e]">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="anim-scale lg:col-span-6">
                <div className="overflow-hidden rounded-[26px] border border-[#e6e4dd] shadow-md">
                  <img
                    src="/pitch/problem-clutter.jpg"
                    alt="Maliyyə dağınıqlığı problemi"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="anim-up-4 mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
                    <div className="text-xl font-extrabold text-[#be123c]">
                      2.7+
                    </div>
                    <div className="text-[11px] text-[#57534e]">
                      Orta kart sayı / nəfər
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
                    <div className="text-xl font-extrabold text-[#111315]">
                      22–28%
                    </div>
                    <div className="text-[11px] text-[#57534e]">
                      İllik kredit faizi
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[#e6e4dd] bg-[#f7f6f2] p-3">
                    <div className="text-xl font-extrabold text-[#b45309]">
                      0
                    </div>
                    <div className="text-[11px] text-[#57534e]">
                      Yerli borc-bitirmə tətbiqi
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 3: UNIQUE INSIGHT ==================== */}
          {current === 2 && (
            <div className="relative z-10 flex flex-col justify-center space-y-8">
              <div className="max-w-3xl space-y-3">
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                  03 · UNİKAL İNSAYT (NİYƏ BİZ QALİB GƏLİRİK?)
                </span>
                <h2 className="anim-up-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Banklar sənin borcunu tez bitirməyini istəmir —{" "}
                  <span className="font-serif font-normal italic text-[#0f5132]">
                    çünki faizdən qazanırlar.
                  </span>
                </h2>
                <p className="anim-up-3 text-sm text-[#57534e] sm:text-base">
                  Bu struktur ziddiyyətə görə heç bir bank tətbiqi müştəriyə
                  &ldquo;bu krediti 8 ay tez bağla&rdquo; deməyəcək. Sifira isə
                  100% müştərinin tərəfindədir.
                </p>
              </div>

              <div className="anim-up-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                {[
                  {
                    icon: "/icons/3d/coin.png",
                    eyebrow: "AZƏRBAYCAN REALLIĞI",
                    title: "17.5% ƏDV Geri Al + Xırda Yığım",
                    desc: "Hər nağdsız alış-verişdən qayıdan ƏDV və qəpik yuvarlaqlaşdırması hiss olunmadan birbaşa ən baha faizli borcu əridir.",
                  },
                  {
                    icon: "/icons/3d/card.png",
                    eyebrow: "0 ₼ İNTEQRASİYA BARYERİ",
                    title: "Bank API-sini gözləmədən işləyir",
                    desc: "Apple Pay Shortcuts, Android bildirişləri, PDF çıxarış və 4-saniyəlik 1-toxunuş FAB ilə bu gündən aktivdir.",
                  },
                  {
                    icon: "/icons/3d/money-bag.png",
                    eyebrow: "VİRAL BÖYÜMƏ MÜHƏRRİKİ",
                    title: "0 Borc Rəqəmli 'Günah Çeki'",
                    desc: "İnsanlar borcunu paylaşmır, amma 'Bu ay 142 ₼ Wolt/Kofe' çeki və AI şərhi Instagram Story-də orqanik yayılır.",
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="flex flex-col justify-between rounded-[24px] border border-[#e6e4dd] bg-[#f7f6f2] p-5 transition hover:-translate-y-1 hover:border-[#0f5132]/40 hover:bg-white hover:shadow-lg"
                  >
                    <div>
                      <img
                        src={card.icon}
                        alt=""
                        className="h-12 w-12 object-contain"
                      />
                      <p className="mt-3 font-mono text-[10px] font-bold tracking-wider text-[#0f5132]">
                        {card.eyebrow}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#111315]">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#57534e]">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SLIDE 4: SOLUTION + LIVE INTERACTIVE DEMO ==================== */}
          {current === 3 && (
            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                  04 · HƏLL &amp; CANLI SİMULYATOR
                </span>
                <h2 className="anim-up-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  1 ekranda aydın cavab:{" "}
                  <span className="text-[#0f5132]">
                    bu gün nə qədər xərcləyim?
                  </span>
                </h2>
                <ul className="anim-up-3 space-y-2.5 text-xs text-[#44403c] sm:text-sm">
                  {[
                    "Bu Gün Rahat Xərcləyə Bilərsən (günlük limit)",
                    "Taksit izləyici (12 aydan 4-ü ödənilib · 8 ay qalıb)",
                    "Dost / Qohum borcu + 1-klik WhatsApp xatırlatması",
                    "Kommunal (Azərişıq/Azəriqaz) & USD/EUR abunəliklər",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#eef6f1] text-[#0f5132]">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Investor Simulator */}
              <div className="anim-scale rounded-[26px] border border-[#0f5132]/25 bg-[#f3f9f6] p-5 sm:p-6 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#0f5132] px-3 py-1 text-[11px] font-bold text-white">
                    ⚡ CANLI İNTERAKTİV DEMO
                  </span>
                  <span className="text-xs font-semibold text-[#57534e]">
                    Nümunə borc: 15,270 ₼
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#e6e4dd] bg-white p-4">
                    <div className="text-[11px] text-[#57534e]">
                      Borcsuz olacağın müddət
                    </div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-sm text-[#78716c] line-through">
                        {demoStats.baseMonths} ay
                      </span>
                      <span className="text-2xl font-extrabold text-[#0f5132]">
                        {demoStats.newMonths} ay
                      </span>
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f5132]">
                      <TrendingDown className="h-3 w-3" />
                      {demoStats.savedMonths} ay daha tez!
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#e6e4dd] bg-white p-4">
                    <div className="text-[11px] text-[#57534e]">
                      Cibində qalan faiz
                    </div>
                    <div className="mt-1 text-2xl font-extrabold text-[#b45309]">
                      +{demoStats.savedInterest} ₼
                    </div>
                    <div className="mt-1 text-[11px] text-[#57534e]">
                      Banka ödənməyən pul
                    </div>
                  </div>
                </div>

                {/* Live Sliders */}
                <div className="mt-5 space-y-3 rounded-2xl border border-[#e6e4dd] bg-white p-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Aylıq əlavə ödəniş + Xırda yığım</span>
                      <span className="text-[#0f5132]">+{demoExtra} ₼/ay</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={250}
                      step={5}
                      value={demoExtra}
                      onChange={(e) => setDemoExtra(Number(e.target.value))}
                      className="mt-1.5 h-2 w-full cursor-pointer accent-[#0f5132]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>ƏDV Geri Al (17.5%) + Bank Keşbeki</span>
                      <span className="text-[#b45309]">+{demoEdv} ₼/ay</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={150}
                      step={5}
                      value={demoEdv}
                      onChange={(e) => setDemoEdv(Number(e.target.value))}
                      className="mt-1.5 h-2 w-full cursor-pointer accent-[#b45309]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 5: TRACTION & VALIDATION ==================== */}
          {current === 4 && (
            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                    05 · TRAKSİYA &amp; DÜRÜST DOĞRULAMA
                  </span>
                  <h2 className="anim-up-2 mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
                    0 ₼ xərclə qurulmuş{" "}
                    <span className="text-[#0f5132]">tam canlı məhsul.</span>
                  </h2>
                </div>
                <span className="anim-up-2 rounded-full border border-[#0f5132]/30 bg-[#eef6f1] px-3.5 py-1 text-xs font-bold text-[#0f5132]">
                  Mərhələ: Public Beta Hazır
                </span>
              </div>

              {/* Animated MiroFish Score Progression */}
              <div className="anim-up-3 grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-[24px] border border-[#e6e4dd] bg-[#f7f6f2] p-5 lg:col-span-7">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#57534e]">
                    MiroFish 6-Persona Simulyasiya İnkişafı (3 Raund)
                  </p>
                  <div className="mt-4 space-y-3.5">
                    {[
                      {
                        label: "Round 1 — İlkin MVP",
                        score: "5.4 / 10",
                        pct: "54%",
                        color: "bg-[#a8a29e]",
                      },
                      {
                        label: "Round 2 — 14 gün sınaq + Günah Çeki",
                        score: "6.8 / 10",
                        pct: "68%",
                        color: "bg-[#b45309]",
                      },
                      {
                        label: "Round 3 — 10 Yerli Funksiya + Asan UX",
                        score: "7.85 / 10",
                        pct: "78.5%",
                        color: "bg-[#0f5132]",
                      },
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{row.label}</span>
                          <span className="font-mono font-bold text-[#111315]">
                            {row.score}
                          </span>
                        </div>
                        <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-[#e6e4dd]">
                          <div
                            className={`h-full rounded-full ${row.color} transition-all duration-1000`}
                            style={{ width: row.pct }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                  {[
                    { k: "0 ₼", v: "Aylıq server & DB xərci (Vercel + Neon)" },
                    { k: "100%", v: "AR Qanun № 998-IIIQ & OWASP təhlükəsizlik" },
                    { k: "Epoint & Payriff", v: "Yerli ödəniş webhook-ları hazırdır" },
                    { k: "PWA + OAuth", v: "Telefona quraşdırma & Google giriş" },
                  ].map((stat) => (
                    <div
                      key={stat.k}
                      className="flex flex-col justify-center rounded-2xl border border-[#e6e4dd] bg-white p-4 shadow-xs"
                    >
                      <div className="text-lg font-extrabold text-[#0f5132]">
                        {stat.k}
                      </div>
                      <div className="mt-1 text-[11px] leading-snug text-[#57534e]">
                        {stat.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 6: BUSINESS MODEL ==================== */}
          {current === 5 && (
            <div className="relative z-10 space-y-6">
              <div>
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                  06 · BİZNES MODELİ &amp; İQTİSADİYYAT
                </span>
                <h2 className="anim-up-2 mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
                  0 Reklam.{" "}
                  <span className="font-serif font-normal italic text-[#0f5132]">
                    Yüksək marjalı Freemium + B2B.
                  </span>
                </h2>
              </div>

              <div className="anim-up-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-[24px] border border-[#e6e4dd] bg-[#f7f6f2] p-5">
                  <div className="text-xs font-bold uppercase text-[#57534e]">
                    Pulsuz + 14 Gün Sınaq
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-[#111315]">
                    0 ₼
                  </div>
                  <p className="mt-2 text-xs text-[#57534e]">
                    Kartsız 14 gün Pro sınaq. 4 borc, 5 proqram + limitsiz
                    kommunal, Dost borcu və Maliyyə Balı daimi pulsuz.
                  </p>
                </div>

                <div className="relative rounded-[24px] border-2 border-[#0f5132] bg-[#eef6f1] p-5 shadow-md">
                  <span className="absolute -top-3 right-4 rounded-full bg-[#0f5132] px-3 py-0.5 text-[10px] font-bold text-white">
                    ƏSAS GƏLİR
                  </span>
                  <div className="text-xs font-bold uppercase text-[#0f5132]">
                    Sifira Pro (Aylıq / Ömürlük)
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#111315]">
                      4.99 ₼
                    </span>
                    <span className="text-xs text-[#57534e]">
                      / ay · ya 49.99 ₼ ömürlük
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-[#44403c]">
                    Limitsiz borc/abunəlik, Avto-Kart, dərin qrafiklər,
                    &ldquo;Alsam nə olar?&rdquo; simulyatoru və AI məsləhətçi.
                  </p>
                </div>

                <div className="rounded-[24px] border border-[#e6e4dd] bg-[#f7f6f2] p-5">
                  <div className="text-xs font-bold uppercase text-[#b45309]">
                    2-ci Qat · B2B Refinansman
                  </div>
                  <div className="mt-2 text-3xl font-extrabold text-[#b45309]">
                    30–60 ₼
                  </div>
                  <p className="mt-2 text-xs text-[#57534e]">
                    26%-lik bahalı krediti olan istifadəçini 13%-lik tərəfdaş
                    banka yönəldəndə bankdan alınan uğurlu müştəri (CPL) haqqı.
                  </p>
                </div>
              </div>

              <div className="anim-up-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e4dd] bg-white px-5 py-3.5 text-xs">
                <span>
                  <strong>Bruto Marja:</strong>{" "}
                  <span className="text-[#0f5132] font-bold">85%+</span>
                </span>
                <span>
                  <strong>Hədəf LTV / CAC:</strong>{" "}
                  <span className="text-[#0f5132] font-bold">6x+</span>{" "}
                  (orqanik viral paylama hesabına)
                </span>
                <span>
                  <strong>Ödəniş:</strong>{" "}
                  <span className="font-semibold">Epoint.az / Payriff</span>
                </span>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 7: MARKET SIZE ==================== */}
          {current === 6 && (
            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                  07 · BAZAR HƏCMİ (AZƏRBAYCAN &amp; REGİON)
                </span>
                <h2 className="anim-up-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Bakıdan başlayıb{" "}
                  <span className="text-[#0f5132]">
                    bütün regiona uzanan bazar.
                  </span>
                </h2>
                <div className="anim-up-3 space-y-3">
                  {[
                    {
                      badge: "TAM",
                      val: "2.5M+ aktiv kredit & taksit kartı",
                      sub: "Azərbaycanda əhalinin kredit portfeli ~10 milyard ₼-dən çoxdur.",
                      accent: "border-[#e6e4dd] bg-[#f7f6f2]",
                    },
                    {
                      badge: "SAM",
                      val: "450,000 rəqəmsal maaşlı gənc (20–40 yaş)",
                      sub: "Bakı, Sumqayıt, Gəncə — Birbank/ABB/LeoBank aktiv istifadəçiləri.",
                      accent: "border-[#0f5132]/25 bg-[#f3f9f6]",
                    },
                    {
                      badge: "SOM (3 il)",
                      val: "15,000 ödənişli → ~900,000 ₼ ARR",
                      sub: "SAM-ın cəmi 3.3%-i + Gürcüstan & Özbəkistan genişlənməsi.",
                      accent: "border-[#0f5132] bg-[#eef6f1]",
                    },
                  ].map((m) => (
                    <div
                      key={m.badge}
                      className={`rounded-2xl border p-3.5 ${m.accent}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[#0f5132] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                          {m.badge}
                        </span>
                        <span className="text-sm font-bold text-[#111315]">
                          {m.val}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#57534e]">{m.sub}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="anim-scale lg:col-span-6">
                <div className="overflow-hidden rounded-[26px] border border-[#e6e4dd] shadow-md">
                  <img
                    src="/pitch/baku-vision.jpg"
                    alt="Bakı və regional genişlənmə vizyonu"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 8: COMPETITIVE MATRIX ==================== */}
          {current === 7 && (
            <div className="relative z-10 space-y-6">
              <div>
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                  08 · RƏQABƏT MATRİSİ
                </span>
                <h2 className="anim-up-2 mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
                  Niyə Sifira{" "}
                  <span className="font-serif font-normal italic text-[#0f5132]">
                    öz kateqoriyasında təkdir?
                  </span>
                </h2>
              </div>

              <div className="anim-up-3 overflow-x-auto rounded-2xl border border-[#e6e4dd]">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#f7f6f2] text-[#44403c]">
                    <tr>
                      <th className="px-4 py-3 font-bold">Xüsusiyyət</th>
                      <th className="bg-[#eef6f1] px-4 py-3 font-extrabold text-[#0f5132]">
                        Sifira ✨
                      </th>
                      <th className="px-4 py-3 font-semibold">
                        Bank Tətbiqləri
                      </th>
                      <th className="px-4 py-3 font-semibold">
                        Xarici (YNAB/Ditch)
                      </th>
                      <th className="px-4 py-3 font-semibold">Excel / Qeyd</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eceae3] bg-white">
                    {[
                      ["Bütün banklar 1 yerdə", "✅", "❌ Tək bank", "⚠️ ABŞ/AB", "⚠️ Əl ilə"],
                      ["0% Taksit & 17.5% ƏDV Geri Al", "✅", "❌", "❌", "❌"],
                      ["Dost/Qohum borcu + WhatsApp", "✅", "❌", "❌", "⚠️"],
                      ["Borc bağlama strategiyası + AI", "✅", "❌", "✅", "❌"],
                      ["Azərbaycan dili + 4.99 ₼ qiymət", "✅", "✅", "❌ ($15/ay)", "✅"],
                    ].map(([feat, sifira, bank, foreign, excel]) => (
                      <tr key={feat}>
                        <td className="px-4 py-3 font-semibold text-[#111315]">
                          {feat}
                        </td>
                        <td className="bg-[#f3f9f6] px-4 py-3 font-bold text-[#0f5132]">
                          {sifira}
                        </td>
                        <td className="px-4 py-3 text-[#57534e]">{bank}</td>
                        <td className="px-4 py-3 text-[#57534e]">{foreign}</td>
                        <td className="px-4 py-3 text-[#57534e]">{excel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== SLIDE 9: 12-MONTH ROADMAP ==================== */}
          {current === 8 && (
            <div className="relative z-10 space-y-6">
              <div>
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                  09 · 12 AYLIQ YOL XƏRİTƏSİ
                </span>
                <h2 className="anim-up-2 mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
                  100 beta istifadəçidən{" "}
                  <span className="text-[#0f5132]">regional liderliyə.</span>
                </h2>
              </div>

              <div className="anim-up-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    q: "Q1 · İNDİ",
                    title: "Bakı Beta & Viral Dövr",
                    items: [
                      "İlk 100 real istifadəçi",
                      "TikTok / Reels 'Günah Çeki' kampaniyası",
                      "SABAH.HUB / IDDA müraciəti",
                    ],
                    active: true,
                  },
                  {
                    q: "Q2 · 3–6 AY",
                    title: "Monetizasiya & Ödəniş",
                    items: [
                      "Epoint.az / Payriff canlı aktivasiya",
                      "500+ ödənişli Pro abunəçi",
                      "sifira.az rəsmi domen & VÖEN",
                    ],
                    active: false,
                  },
                  {
                    q: "Q3 · 6–9 AY",
                    title: "Bank Tərəfdaşlığı & Mobil",
                    items: [
                      "iOS & Android tətbiq buraxılışı",
                      "İlk B2B Refinansman tərəfdaşı",
                      "AMB Open Banking hazırlığı",
                    ],
                    active: false,
                  },
                  {
                    q: "Q4 · 9–12 AY",
                    title: "Regional Genişlənmə",
                    items: [
                      "5,000+ ödənişli istifadəçi",
                      "Gürcüstan & Özbəkistan lokalizasiyası",
                      "Seed investisiya raundu",
                    ],
                    active: false,
                  },
                ].map((step) => (
                  <div
                    key={step.q}
                    className={`rounded-[24px] border p-5 ${
                      step.active
                        ? "border-[#0f5132] bg-[#eef6f1]"
                        : "border-[#e6e4dd] bg-[#f7f6f2]"
                    }`}
                  >
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                        step.active
                          ? "bg-[#0f5132] text-white"
                          : "bg-white text-[#57534e]"
                      }`}
                    >
                      {step.q}
                    </span>
                    <h3 className="mt-2.5 text-sm font-bold text-[#111315]">
                      {step.title}
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-xs text-[#57534e]">
                      {step.items.map((it) => (
                        <li key={it} className="flex items-start gap-1.5">
                          <span className="text-[#0f5132]">•</span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SLIDE 10: THE ASK & CLOSING ==================== */}
          {current === 9 && (
            <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <span className="anim-up-1 font-mono text-xs font-bold uppercase tracking-widest text-[#0f5132]">
                  10 · TƏKLİFİMİZ (THE ASK)
                </span>
                <h2 className="anim-up-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Azərbaycanın borcsuz gələcəyini{" "}
                  <span className="font-serif font-normal italic text-[#0f5132]">
                    birlikdə quraq.
                  </span>
                </h2>
                <p className="anim-up-3 text-sm text-[#44403c]">
                  Pre-Seed / İnkubasiya mərhələsi üçün{" "}
                  <strong className="text-[#111315]">
                    25,000 ₼ – 50,000 ₼
                  </strong>{" "}
                  investisiya və strateji mentorluq (SABAH.HUB, IDDA, mələk
                  investorlar) axtarırıq.
                </p>

                <div className="anim-up-4 space-y-2.5">
                  {[
                    { label: "40% · Böyümə & Viral Marketinq (TikTok/Reels)", w: "40%", c: "bg-[#0f5132]" },
                    { label: "35% · Mobil Tətbiq & Open Banking", w: "35%", c: "bg-[#14532d]" },
                    { label: "25% · Hüquqi, Ödəniş & İnfrastruktur", w: "25%", c: "bg-[#b45309]" },
                  ].map((u) => (
                    <div key={u.label}>
                      <div className="text-xs font-semibold text-[#111315]">
                        {u.label}
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-[#eceae3]">
                        <div className={`h-full rounded-full ${u.c}`} style={{ width: u.w }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="anim-scale rounded-[26px] border border-[#0f5132]/25 bg-[#f3f9f6] p-6 text-center lg:col-span-5">
                <img
                  src="/icons/3d/target.png"
                  alt=""
                  className="mx-auto h-16 w-16 object-contain"
                />
                <h3 className="mt-3 text-xl font-extrabold text-[#111315]">
                  Sifira — Canlı Demo
                </h3>
                <p className="mt-1 text-xs text-[#57534e]">
                  Təsisçi: <strong>Kərim Həsənov</strong> · Bakı, Azərbaycan
                </p>
                <div className="mt-5 space-y-2.5">
                  <Link
                    href="/app"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0f5132] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0b3d26]"
                  >
                    Canlı Tətbiqi Yoxla
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <a
                    href="mailto:kerimhsvv@gmail.com?subject=Sifira%20Investor%20Pitch"
                    className="flex w-full items-center justify-center rounded-full border border-[#dcd9cf] bg-white px-5 py-2.5 text-xs font-semibold text-[#111315] transition hover:border-[#0f5132]/40"
                  >
                    kerimhsvv@gmail.com
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Speaker Notes Drawer (startupskill.me 2-min script) */}
      {showNotes && (
        <div className="no-print fixed bottom-20 left-1/2 z-50 w-[92%] max-w-3xl -translate-x-1/2 rounded-2xl border border-[#0f5132]/30 bg-[#111315]/95 p-4 text-xs text-[#f7f6f2] shadow-2xl backdrop-blur">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              🎤 Spiker Qeydi ({activeSlide.tag})
            </span>
            <button
              type="button"
              onClick={() => setShowNotes(false)}
              className="rounded-full p-1 text-[#a8a29e] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 leading-relaxed text-[#e7e5e4]">
            {activeSlide.speakerNote}
          </p>
        </div>
      )}

      {/* Bottom Slide Controls & Thumbnails */}
      <footer className="no-print relative z-40 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-2 pb-5 sm:px-8">
        <button
          type="button"
          onClick={goPrev}
          disabled={current === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-white px-4 py-2 text-xs font-bold text-[#111315] transition hover:border-[#0f5132]/40 disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Əvvəlki
        </button>

        {/* Slide Jump Pills */}
        <div className="hidden items-center gap-1 md:flex">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCurrent(idx)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                idx === current
                  ? "bg-[#0f5132] text-white"
                  : "text-[#57534e] hover:bg-[#e6e4dd]/60 hover:text-[#111315]"
              }`}
            >
              {idx + 1}. {s.shortTitle}
            </button>
          ))}
        </div>

        <div className="font-mono text-xs font-semibold text-[#57534e] md:hidden">
          {current + 1} / {SLIDES.length}
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={current === SLIDES.length - 1}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0b3d26] disabled:opacity-35"
        >
          Növbəti
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </footer>
    </div>
  );
}
