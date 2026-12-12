"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

const INITIAL_DEBT = 15270;
const BEATS = [
  {
    num: "01",
    tag: "XIRDA PUL YIĞIMI",
    icon: "/icons/3d/coin.png",
    title: "Hər alış-verişdən qalan xırda borcu azaldır",
    detail:
      "Bravo-da 24,30 ₼ xərclədikdə 25 ₼-ə tamamlayır, qalan 0,70 ₼-ı borc üçün kənara qoyur. 1 ₼, 5 ₼, 10 ₼ və ya öz istədiyin rəqəmi seç.",
    metric: "+42,60 ₼ / ay",
    metricLabel: "orta xırda yığım",
  },
  {
    num: "02",
    tag: "ABUNƏLİK NƏZARƏTİ",
    icon: "/icons/3d/bell.png",
    title: "Unudulan abunəlikləri tap və dayandır",
    detail:
      "Netflix, Spotify, ChatGPT, Wolt+ və mobil tarifləri bir ekranda gör. Pul çıxılmazdan 5 gün əvvəl xəbərdarlıq al, işlətmədiyini dayandır.",
    metric: "+52,50 ₼ / ay",
    metricLabel: "cibində qalan pul",
  },
  {
    num: "03",
    tag: "AĞILLI BORC PLANI",
    icon: "/icons/3d/chart.png",
    title: "Ən baha faizi əvvəl sil, 0 ₼-a tez çat",
    detail:
      "Kapital Bank, ABB, LeoBank kreditlərini ən sərfəli sıra ilə düz. Pulsuz AI köməkçi hansı borcu əvvəl bağlamağın daha sərfəli olduğunu hesablayır.",
    metric: "7 ay tez",
    metricLabel: "1 420 ₼ az faiz",
  },
];

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

/**
 * Scroll-driven pinned Sifira Journey stage (260svh).
 * Single rAF scroll handler writes directly to DOM refs (no React state thrash)
 * so the live AZN balance ticks smoothly from 15 270,00 ₼ down to 0,00 ₼
 * while stepping through the 3 core Sifira beats.
 */
export default function ScrollJourney() {
  const stageRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;

    const render = () => {
      raf = 0;
      const rect = stage.getBoundingClientRect();
      const scrollable = Math.max(1, stage.offsetHeight - window.innerHeight);
      const raw = reduced ? 1 : clamp(-rect.top / scrollable, 0, 1);
      const eased = easeOutCubic(raw);

      // Update live AZN debt readout
      const currentDebt = Math.max(0, INITIAL_DEBT * (1 - eased));
      if (readoutRef.current) {
        readoutRef.current.textContent = `${currentDebt.toLocaleString("az-AZ", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} ₼`;
      }

      // Update progress bar & percent
      const pct = Math.round(eased * 100);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${eased.toFixed(4)})`;
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${pct}% SİLİNİB`;
      }

      // Update drawn SVG debt-to-zero curve
      if (pathRef.current) {
        const len = 520;
        pathRef.current.style.strokeDashoffset = `${(len * (1 - eased)).toFixed(1)}`;
      }

      // Highlight active beat card cleanly via direct style
      const activeIdx = raw < 0.34 ? 0 : raw < 0.68 ? 1 : 2;
      beatRefs.current.forEach((el, idx) => {
        if (!el) return;
        const isActive = reduced ? true : idx === activeIdx;
        el.style.opacity = isActive ? "1" : "0.38";
        el.style.borderColor = isActive
          ? "rgba(15, 81, 50, 0.45)"
          : "rgba(230, 228, 221, 1)";
        el.style.transform = isActive ? "translate3d(0, 0, 0)" : "translate3d(0, 4px, 0)";
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    render();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="how-it-works"
      aria-label="Sifira necə işləyir"
      style={{ position: "relative", background: "#f7f6f2" }}
    >
      <div ref={stageRef} style={{ position: "relative", height: "250svh" }}>
        <div
          style={{
            position: "sticky",
            top: 0,
            height: "100svh",
            minHeight: "620px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "clamp(20px, 4vw, 64px)",
            overflow: "hidden",
          }}
        >
          <div className="mx-auto w-full max-w-6xl">
            {/* Top Header + Live Scroll Counter */}
            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "11px",
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: "#0f5132",
                  }}
                >
                  SCROLL İLƏ BORCUN AZALMASINI İZLƏ
                </p>
                <h2
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 600,
                    fontSize: "clamp(2rem, 4.4vw, 3.6rem)",
                    lineHeight: 1.04,
                    letterSpacing: "-0.03em",
                    color: "#111315",
                    marginTop: "10px",
                  }}
                >
                  Üç sadə vərdiş,
                  <br />
                  <em
                    style={{
                      fontFamily: "'Instrument Serif', Georgia, serif",
                      fontStyle: "italic",
                      fontWeight: 400,
                      color: "#0f5132",
                    }}
                  >
                    sıfır
                  </em>{" "}
                  borc hədəfi.
                </h2>
              </div>

              <div className="rounded-[24px] border border-[#e6e4dd] bg-white p-5 shadow-[0_2px_12px_rgba(17,19,21,0.04)] lg:col-span-5">
                <div className="flex items-center justify-between">
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "10.5px",
                      letterSpacing: "0.14em",
                      color: "#78716c",
                    }}
                  >
                    CANLI BORC QALIĞI
                  </span>
                  <span
                    ref={pctRef}
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "10.5px",
                      letterSpacing: "0.14em",
                      color: "#0f5132",
                    }}
                  >
                    0% SİLİNİB
                  </span>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-4">
                  <span
                    ref={readoutRef}
                    style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: "clamp(1.8rem, 3.2vw, 2.7rem)",
                      fontWeight: 700,
                      letterSpacing: "-0.03em",
                      fontVariantNumeric: "tabular-nums",
                      color: "#111315",
                    }}
                  >
                    15 270,00 ₼
                  </span>

                  {/* Mini scroll-drawn descent curve */}
                  <svg
                    viewBox="0 0 180 54"
                    className="h-11 w-32 shrink-0 overflow-visible"
                    aria-hidden
                  >
                    <path
                      d="M 4 8 C 52 10, 96 22, 176 50"
                      fill="none"
                      stroke="#dcd9cf"
                      strokeWidth="2"
                      strokeDasharray="3 4"
                    />
                    <path
                      ref={pathRef}
                      d="M 4 8 C 52 10, 96 22, 176 50"
                      fill="none"
                      stroke="#0f5132"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeDasharray="520"
                      strokeDashoffset="520"
                    />
                  </svg>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#eceae3]">
                  <div
                    ref={progressBarRef}
                    style={{
                      height: "100%",
                      width: "100%",
                      background: "#0f5132",
                      transformOrigin: "0 50%",
                      transform: "scaleX(0)",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 3 Beats Grid */}
            <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
              {BEATS.map((beat, idx) => (
                <div
                  key={beat.num}
                  ref={(el) => {
                    beatRefs.current[idx] = el;
                  }}
                  style={{
                    borderRadius: "24px",
                    border: "1px solid #e6e4dd",
                    background: "#ffffff",
                    boxShadow: "0 2px 10px rgba(17,19,21,0.04)",
                    padding: "clamp(18px, 2vw, 26px)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "16px",
                    opacity: idx === 0 ? 1 : 0.45,
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: "10.5px",
                          letterSpacing: "0.14em",
                          color: "#0f5132",
                        }}
                      >
                        {beat.num} · {beat.tag}
                      </span>
                      <img
                        src={beat.icon}
                        alt=""
                        aria-hidden="true"
                        width={52}
                        height={52}
                        className="h-12 w-12 shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_6px_12px_rgba(17,19,21,0.14)]"
                      />
                    </div>
                    <h3
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: "clamp(1.05rem, 1.4vw, 1.25rem)",
                        fontWeight: 600,
                        letterSpacing: "-0.02em",
                        lineHeight: 1.25,
                        color: "#111315",
                        marginTop: "10px",
                      }}
                    >
                      {beat.title}
                    </h3>
                    <p
                      style={{
                        fontSize: "13.5px",
                        lineHeight: 1.55,
                        color: "#57534e",
                        marginTop: "8px",
                      }}
                    >
                      {beat.detail}
                    </p>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-[#e6e4dd] pt-3">
                    <span
                      style={{
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        fontSize: "18px",
                        fontWeight: 700,
                        fontVariantNumeric: "tabular-nums",
                        color: "#0f5132",
                      }}
                    >
                      {beat.metric}
                    </span>
                    <span
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "10.5px",
                        color: "#78716c",
                      }}
                    >
                      {beat.metricLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  letterSpacing: "0.1em",
                  color: "#57534e",
                }}
              >
                BANK ŞİFRƏSİ TƏLƏB OLUNMUR · CSV VƏ YA ƏLLƏ DAXİLETMƏ
              </span>
              <Link
                href="/register"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 20px",
                  borderRadius: "999px",
                  background: "#0f5132",
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                İndi pulsuz başla →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Clean hairline divider into dark Bento Footer */}
      <div
        aria-hidden="true"
        className="mx-auto max-w-6xl px-4 sm:px-6"
      >
        <div className="h-px w-full bg-[#eceae3]" />
      </div>
    </section>
  );
}
