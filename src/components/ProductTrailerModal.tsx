"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react";

interface ProductTrailerModalProps {
  open: boolean;
  onClose: () => void;
  ctaHref?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

interface TrailerScene {
  step: string;
  badge: string;
  title: string;
  subtitle: string;
  whereToClick: string;
  bullets: string[];
  icon: string;
  accentColor: string;
  mockCard: {
    header: string;
    primaryValue: string;
    primarySub: string;
    chips: string[];
    actionLabel: string;
  };
}

const SCENES: TrailerScene[] = [
  {
    step: "01 / 05",
    badge: "İLK 30 SANİYƏ",
    title: "1. Aylıq gəlirini yaz və başla",
    subtitle:
      "Qeydiyyatdan keçən kimi açılan pəncərədə aylıq maaşını (və ya tələbə büdcəni) seç. Borcun yoxdursa, bir kliklə 'Borcsuz büdcə' rejiminə keç.",
    whereToClick: "Haradan? Girişdə avtomatik açılır · ya da Büdcə → Maaşım",
    bullets: [
      "Hazır məbləğ çipləri: 450 ₼, 800 ₼, 1,300 ₼, 2,000 ₼",
      "Sifira dərhal 'Bu gün rahat xərcləyə bilərsən' limitini hesablayır",
      "İstənilən vaxt 'Maaşım yatdı!' düyməsi ilə yeniləyə bilərsən",
    ],
    icon: "/icons/3d/target.png",
    accentColor: "#0f5132",
    mockCard: {
      header: "BU GÜN RAHAT XƏRCLƏYƏ BİLƏRSƏN",
      primaryValue: "32.50 ₼ / gün",
      primarySub: "Ayın sonuna qalan sərbəst pul: 585 ₼",
      chips: ["450 ₼", "1 300 ₼ ✓", "2 000 ₼"],
      actionLabel: "Maaşım yatdı! (Bölüşdür)",
    },
  },
  {
    step: "02 / 05",
    badge: "KREDİT VƏ TAKSİT",
    title: "2. Borc və taksitini 10 saniyəyə əlavə et",
    subtitle:
      "Borclar bölməsində '+ Yeni borc əlavə et' düyməsinə bas. Bankı, qalıq məbləği və aylıq ödənişi yaz — Sifira hansı borcu əvvəl bağlamağı özü planlasın.",
    whereToClick: "Haradan? Yuxarı/aşağı menyuda 'Borclar' → '+ Yeni borc əlavə et'",
    bullets: [
      "Birbank 0%, TamKart 0%, ABB, LeoBank, Qızıl-Lombard dəstəyi",
      "Taksit sayğacı: '12 aydan 4-ü ödənilib · 8 ay qalıb'",
      "Hər ay 'Bu ayı ödə' basanda balans azalır və ay avtomatik +1 artır",
    ],
    icon: "/icons/3d/card.png",
    accentColor: "#0f5132",
    mockCard: {
      header: "BİRBANK TAKSİT · KAPİTAL BANK",
      primaryValue: "1 150.00 ₼",
      primarySub: "📅 12 aydan 4-ü ödənilib · 8 ay qalıb · 0% Faizsiz",
      chips: ["Bu ayı ödə (192 ₼)", "+50 ₼"],
      actionLabel: "💡 Nağdsız ödə · 17.5% ƏDV Geri Al",
    },
  },
  {
    step: "03 / 05",
    badge: "GÜNDƏLİK VƏRDİŞ",
    title: "3. Sol aşağıdan 4 saniyəyə xərc yaz",
    subtitle:
      "Metro, kofe, Bolt, Wolt və ya m10 xərclərini sol aşağıdakı qara '+ Xərc yaz' düyməsi ilə 1 toxunuşa yaz. Xırda qəpiklər və 17.5% ƏDV Geri Al borcunu əridir.",
    whereToClick: "Haradan? Ekranın sol aşağı küncündə '+ Xərc yaz' düyməsi",
    bullets: [
      "1 toxunuşlu Bakı şablonları: 🚇 Metro, ☕ Kofe, 🚕 Bolt, 🌯 Wolt",
      "Avtomatik Xırda Yığım (məs: 6.40 ₼ → +3.60 ₼ borc fonduna)",
      "Əsas ekranda 'ƏDV Geri Al + Keşbek' sürgüsünü çək, fərqi canlı gör",
    ],
    icon: "/icons/3d/coin.png",
    accentColor: "#b45309",
    mockCard: {
      header: "4 SANİYƏLİK SÜRƏTLİ XƏRC",
      primaryValue: "+3.60 ₼ xırda yığım!",
      primarySub: "'Coffee Moffie (6.40 ₼)' yazıldı · Borc fonduna əlavə edildi",
      chips: ["🚇 Metro 0.50 ₼", "☕ Kofe 5.50 ₼", "🚕 Bolt 5 ₼", "🌯 Wolt 14 ₼"],
      actionLabel: "ƏDV Geri Al +35 ₼/ay → 9 ay tez bitir!",
    },
  },
  {
    step: "04 / 05",
    badge: "GÜNDƏLİK HƏYAT",
    title: "4. Kommunal, Abunəlik və Dost Borcları",
    subtitle:
      "Azərişıq, Azəriqaz, MTK, kirayə və USD abunəliklərini 'Abunəlik' bölməsinə yaz. Dost-qohum borclarını isə 'Borclar' bölməsinin aşağısında 2 tərəfli izlə.",
    whereToClick: "Haradan? 'Abunəlik' bölməsi + 'Borclar' → 🤝 Dost / Qohum borcları",
    bullets: [
      "Kommunallar (Azərişıq, Azəriqaz, Azərsu, MTK) tam pulsuzdur",
      "İşlətmədiyin Netflix/Spotify-ı 'Dayandır' → pulu borca yönəlsin",
      "Dost borcunda 'Xatırlat' düyməsi nəzakətli WhatsApp mətni kopyalayır",
    ],
    icon: "/icons/3d/bell.png",
    accentColor: "#0f5132",
    mockCard: {
      header: "DOST / QOHUM BORCLARI & KOMMUNAL",
      primaryValue: "+80.00 ₼ alacağım",
      primarySub: "Azərişıq · Azəriqaz · ChatGPT ($20) · 5 gün qala xəbərdarlıq",
      chips: ["💬 WhatsApp Xatırlat", "✓ Qaytarıldı", "✓ Bu ay ödənildi"],
      actionLabel: "Heç bir ödəniş tarixini unutma!",
    },
  },
  {
    step: "05 / 05",
    badge: "AI & PAYLAŞIM",
    title: "5. AI Köməkçidən soruş və Günah Çekini paylaş",
    subtitle:
      "Sağ aşağıdakı sarı lampaya basıb 'Hansı borcumu əvvəl bağlayım?' soruş və ya '🔥 Danla Məni' rejimini aç. Ayın sonunda 0 borc rəqəmli Günah Çekini (.png) paylaş!",
    whereToClick: "Haradan? Sağ aşağı künc (AI Köməkçi) · Əsas ekran → 'Hesabat kartını paylaş'",
    bullets: [
      "💼 Ciddi Məsləhətçi və 🔥 Danla Məni (Roast) rejimləri",
      "Wolt & Kofe Günah Çeki — heç bir borc rəqəmi görünmür",
      "Telefona tətbiq kimi quraşdır (PWA) — App Store gözləmədən işlət",
    ],
    icon: "/icons/3d/bulb.png",
    accentColor: "#0f5132",
    mockCard: {
      header: "SİFİRA AI KÖMƏKÇİ & GÜNAH ÇEKİ",
      primaryValue: "🧾 142 ₼ Wolt & Kofe",
      primarySub: "'Kofe yerinə bu pulu borca atsaydın 4 ay tez azad idin 🔥'",
      chips: ["💼 Ciddi Məsləhətçi", "🔥 Danla Məni", "📲 .PNG Yüklə"],
      actionLabel: "İndi başlamağa tam hazırsan!",
    },
  },
];

const SCENE_DURATION_MS = 6500;

export default function ProductTrailerModal({
  open,
  onClose,
  ctaHref,
  ctaLabel = "İndi başla →",
  onCtaClick,
}: ProductTrailerModalProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!open) {
      setIndex(0);
      setProgress(0);
      setPlaying(true);
      return;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        setIndex((i) => Math.min(SCENES.length - 1, i + 1));
        setProgress(0);
      }
      if (e.key === "ArrowLeft") {
        setIndex((i) => Math.max(0, i - 1));
        setProgress(0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !playing) return;
    const tickMs = 50;
    const stepPct = (tickMs / SCENE_DURATION_MS) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + stepPct >= 100) {
          setIndex((cur) => {
            if (cur >= SCENES.length - 1) {
              setPlaying(false);
              return cur;
            }
            return cur + 1;
          });
          return 0;
        }
        return prev + stepPct;
      });
    }, tickMs);

    return () => clearInterval(timer);
  }, [open, playing]);

  if (!open) return null;

  const scene = SCENES[index];

  const jumpTo = (i: number) => {
    setIndex(i);
    setProgress(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sifira Necə İşləyir — Video İzah"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/75 p-3 backdrop-blur-md sm:p-5"
    >
      <style jsx>{`
        @keyframes trailerSlideIn {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .trailer-anim {
          animation: trailerSlideIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
      `}</style>

      <div className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-[#dcd9cf] bg-[#f7f6f2] text-[#111315] shadow-[0_30px_80px_rgba(0,0,0,0.45)] sm:rounded-[28px]">
        {/* Top Story-Style Progress Bars */}
        <div className="grid grid-cols-5 gap-1.5 px-5 pt-4">
          {SCENES.map((s, i) => (
            <button
              key={s.step}
              type="button"
              onClick={() => jumpTo(i)}
              aria-label={`Addım ${i + 1}`}
              className="h-1.5 overflow-hidden rounded-full bg-[#dcd9cf]"
            >
              <div
                className="h-full rounded-full bg-[#0f5132] transition-all duration-75"
                style={{
                  width:
                    i < index ? "100%" : i === index ? `${progress}%` : "0%",
                }}
              />
            </button>
          ))}
        </div>

        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 pt-3 pb-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#eef6f1] px-2.5 py-1 font-mono text-[10px] font-bold text-[#0f5132]">
              <Sparkles className="h-3 w-3" />
              SİFİRA İZAH · {scene.step}
            </span>
            <span className="hidden text-xs font-semibold text-[#57534e] sm:inline">
              {scene.badge}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (!playing && index === SCENES.length - 1 && progress >= 99) {
                  setIndex(0);
                  setProgress(0);
                }
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#dcd9cf] bg-white px-3 py-1 text-[11px] font-semibold text-[#111315] transition hover:border-[#0f5132]/40"
            >
              {playing ? (
                <>
                  <Pause className="h-3 w-3 text-[#0f5132]" />
                  Dayandır
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-[#0f5132]" />
                  Oynat
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Bağla"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#dcd9cf] bg-white text-[#57534e] transition hover:text-[#111315]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Animated Scene Body (scrollable on short phones) */}
        <div
          key={index}
          className="trailer-anim grid flex-1 grid-cols-1 items-center gap-4 overflow-y-auto px-5 py-3 sm:gap-5 sm:px-7 sm:py-5 md:grid-cols-12"
        >
          {/* Left: Clear Azerbaijani Walkthrough */}
          <div className="space-y-3 md:col-span-7">
            <h2 className="text-xl font-extrabold tracking-tight text-[#111315] sm:text-2xl">
              {scene.title}
            </h2>
            <p className="text-xs leading-relaxed text-[#44403c] sm:text-sm">
              {scene.subtitle}
            </p>

            <div className="rounded-xl border border-[#0f5132]/20 bg-[#eef6f1] px-3 py-2 text-[11px] font-semibold text-[#0f5132]">
              📍 {scene.whereToClick}
            </div>

            <ul className="space-y-1.5 pt-1 text-xs text-[#44403c]">
              {scene.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f5132]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Animated Live UI Preview Card */}
          <div className="md:col-span-5">
            <div className="relative overflow-hidden rounded-[22px] border border-[#dcd9cf] bg-white p-4 shadow-[0_14px_34px_rgba(17,19,21,0.08)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#57534e]">
                  {scene.mockCard.header}
                </span>
                <img
                  src={scene.icon}
                  alt=""
                  className="h-10 w-10 shrink-0 object-contain"
                />
              </div>

              <div
                style={{ color: scene.accentColor }}
                className="mt-2 text-2xl font-extrabold tracking-tight"
              >
                {scene.mockCard.primaryValue}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#57534e]">
                {scene.mockCard.primarySub}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {scene.mockCard.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-[#e6e4dd] bg-[#f7f6f2] px-2.5 py-1 text-[10.5px] font-semibold text-[#111315]"
                  >
                    {chip}
                  </span>
                ))}
              </div>

              <div className="mt-3.5 rounded-xl bg-[#0f5132] px-3 py-2 text-center text-[11px] font-bold text-white">
                {scene.mockCard.actionLabel}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e4dd] bg-white px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => jumpTo(Math.max(0, index - 1))}
              disabled={index === 0}
              className="inline-flex items-center gap-1 rounded-full border border-[#dcd9cf] bg-[#f7f6f2] px-3.5 py-1.5 text-xs font-semibold text-[#111315] transition hover:border-[#0f5132]/40 disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Geri
            </button>
            <button
              type="button"
              onClick={() => jumpTo(Math.min(SCENES.length - 1, index + 1))}
              disabled={index === SCENES.length - 1}
              className="inline-flex items-center gap-1 rounded-full border border-[#dcd9cf] bg-[#f7f6f2] px-3.5 py-1.5 text-xs font-semibold text-[#111315] transition hover:border-[#0f5132]/40 disabled:opacity-35"
            >
              Növbəti
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {ctaHref ? (
            <Link
              href={ctaHref}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#0b3d26]"
            >
              {ctaLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onCtaClick?.();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f5132] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#0b3d26]"
            >
              {ctaLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
