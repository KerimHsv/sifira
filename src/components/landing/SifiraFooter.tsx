"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { CONTACT, EMAIL } from "@/sections/SmallMachines/content";
import {
  HelloInspector,
  type Glyph,
  type WordLayout,
} from "@/sections/SmallMachines/inspector";
import { Mist } from "@/sections/SmallMachines/mist";

const FS = 200;
const LEAD = 0.92;

const FOOTER_COLUMNS = [
  {
    title: "MƏHSUL",
    links: [
      { label: "Əsas ekran", href: "/app" },
      { label: "Borclarım", href: "/app" },
      { label: "Abunəliklər", href: "/app" },
      { label: "Xırda pul yığımı", href: "#how-it-works" },
    ],
  },
  {
    title: "İMKANLAR",
    links: [
      { label: "Ən baha faizdən başla", href: "/app" },
      { label: "Ən kiçik borcdan başla", href: "/app" },
      { label: "Bank faylı yüklə (CSV)", href: "/app" },
      { label: "0 ₼ AI Köməkçi", href: "/app" },
    ],
  },
  {
    title: "BANK UYĞUNLUĞU",
    links: [
      { label: "Kapital Bank / Birbank", href: "/app" },
      { label: "ABB / TamKart", href: "/app" },
      { label: "LeoBank", href: "/app" },
      { label: "Unibank & Paşa Bank", href: "/app" },
    ],
  },
  {
    title: "MƏLUMAT & HÜQUQ",
    links: [
      { label: "Məxfilik siyasəti", href: "/privacy" },
      { label: "İstifadə şərtləri", href: "/terms" },
      { label: "Ləğv və geri ödəniş", href: "/refund" },
      { label: "Əlaqə", href: `mailto:${EMAIL}` },
    ],
  },
];

function useBakuTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);
  return useMemo(() => {
    if (!now) return "--:-- AZT";
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Baku",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    return `${get("hour")}:${get("minute")} AZT`;
  }, [now]);
}

export default function SifiraFooter() {
  const bakuTime = useBakuTime();
  const [emailInput, setEmailInput] = useState("");
  const [nlStatus, setNlStatus] = useState<"idle" | "done" | "error">("idle");
  const [copied, setCopied] = useState(false);

  // WebGL2 Mist + Glyph-Measured Inspectable Wordmark refs
  const panelRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const dummyCardRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const measureRefs = useRef<(SVGTextElement | null)[]>([]);
  const hideRef = useRef<SVGCircleElement>(null);
  const showRef = useRef<SVGCircleElement>(null);
  const [layout, setLayout] = useState<WordLayout | null>(null);
  const [unit, setUnit] = useState(1);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await document.fonts.load(`700 ${FS}px Satoshi`);
        await document.fonts.ready;
      } catch {
        /* fallback */
      }
      if (!alive) return;
      const glyphs: Glyph[] = [];
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      CONTACT.word.forEach((line, li) => {
        const el = measureRefs.current[li];
        if (!el) return;
        const y = li * LEAD * FS;
        for (let i = 0; i < line.length; i++) {
          if (line[i] === " ") continue;
          glyphs.push({
            ch: line[i],
            i: glyphs.length,
            line: li,
            x: el.getStartPositionOfChar(i).x,
            x1: el.getEndPositionOfChar(i).x,
            y,
          });
        }
        const b = el.getBBox();
        x0 = Math.min(x0, b.x);
        y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width);
        y1 = Math.max(y1, b.y + b.height);
      });
      if (!glyphs.length) return;
      const pad = FS * 0.03;
      setLayout({
        glyphs,
        box: {
          x: x0 - pad,
          y: y0 - pad,
          w: x1 - x0 + pad * 2,
          h: y1 - y0 + pad * 2,
        },
        fontSize: FS,
      });
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !layout) return;
    const ro = new ResizeObserver(() => {
      const s = Math.min(
        svg.clientWidth / layout.box.w,
        svg.clientHeight / layout.box.h
      );
      setUnit(s > 0 ? s : 1);
    });
    ro.observe(svg);
    return () => ro.disconnect();
  }, [layout]);

  useEffect(() => {
    if (
      !panelRef.current ||
      !mistRef.current ||
      !overlayRef.current ||
      !svgRef.current ||
      !hideRef.current ||
      !showRef.current ||
      !chipRef.current ||
      !dummyCardRef.current
    ) {
      return;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const mist = new Mist(mistRef.current, reduced);
    if (mist.ok) panelRef.current.dataset.mist = "";
    const inspector = new HelloInspector({
      panel: panelRef.current,
      overlay: overlayRef.current,
      svg: svgRef.current,
      hideDot: hideRef.current,
      showDot: showRef.current,
      chip: chipRef.current,
      card: dummyCardRef.current,
      mist,
      layout: () => layoutRef.current,
    });
    return () => {
      inspector.dispose();
      mist.dispose();
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.trim())) {
      setNlStatus("error");
      return;
    }
    setNlStatus("done");
    setEmailInput("");
  };

  const box = layout?.box;
  const big = 4000;
  const viewBox = box
    ? `${box.x} ${box.y} ${box.w} ${box.h}`
    : `0 ${-FS} ${FS * 2.6} ${FS * 2}`;
  const glyphs = layout?.glyphs ?? [];
  const dot = 1.7 / unit;
  const gap = 5.6 / unit;
  const maskRect = box
    ? {
        x: box.x - big,
        y: box.y - big,
        width: box.w + big * 2,
        height: box.h + big * 2,
      }
    : { x: 0, y: 0, width: 0, height: 0 };

  return (
    <footer
      id="contact"
      className="relative bg-[#f7f6f2] pt-14 pb-10 text-[#1c1917]"
    >
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        {/* ROW 1: Solflare Dark Bento 2-Card Split + SafetyKit Flush Form + WebGL2 Wordmark */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Bento Card: Closing CTA + Flush Split Newsletter */}
          <div className="flex flex-col justify-between rounded-[28px] border border-[#e6e4dd] bg-white p-6 sm:p-8 lg:col-span-5">
            <div>
              {/* Baseten Live Operational Status Pill */}
              <div className="inline-flex items-center gap-2 rounded-full border border-[#e6e4dd] bg-[#f2f0ea] px-3 py-1 text-[11.5px] text-[#44403c]">
                <span className="h-2 w-2 rounded-full bg-[#0f5132]" />
                <span>Bütün sistemlər aktiv</span>
                <span className="text-[#78716c]">·</span>
                <span
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  className="text-[11px] text-[#57534e]"
                >
                  Bakı {bakuTime}
                </span>
              </div>

              <h2
                style={{
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: "clamp(1.9rem, 3.2vw, 2.7rem)",
                  lineHeight: 1.06,
                  letterSpacing: "-0.03em",
                }}
                className="mt-5 font-medium text-[#111315]"
              >
                Hər qəpiyi borcu{" "}
                <em
                  style={{
                    fontFamily: "'Instrument Serif', Georgia, serif",
                    fontStyle: "italic",
                    fontWeight: 400,
                  }}
                  className="text-[#0f5132]"
                >
                  sıfırlamağa.
                </em>
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#57534e]">
                Kreditlər, taksit kartları, abunəliklər və AZN yuvarlaqlaşdırma —
                hamısı bir yerdə, 0 ₼ ilə elə indi başla.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0f5132] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0b3d26]"
                >
                  İndi pulsuz başla
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#dcd9cf] px-4 py-3 text-xs font-medium text-[#44403c] transition hover:border-white/30 hover:text-[#111315]"
                >
                  Daxil ol
                </Link>
              </div>
            </div>

            {/* SafetyKit Flush Split Newsletter Bar */}
            <div className="mt-8 border-t border-[#e6e4dd] pt-5">
              <div
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="text-[10.5px] uppercase tracking-[0.14em] text-[#57534e]"
              >
                YENİLİKLƏRƏ ABUNƏ OL
              </div>
              <form
                onSubmit={handleSubscribe}
                noValidate
                className="mt-2.5 flex overflow-hidden rounded-xl border border-[#dcd9cf] bg-[#f7f6f2]"
              >
                <label htmlFor="sifira-footer-email" className="sr-only">
                  E-poçt ünvanı
                </label>
                <input
                  id="sifira-footer-email"
                  type="email"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (nlStatus !== "idle") setNlStatus("idle");
                  }}
                  placeholder="adiniz@mail.az"
                  className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-[#111315] placeholder:text-[#78716c] focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-[#0f5132] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0b3d26]"
                >
                  Qoşul →
                </button>
              </form>
              {nlStatus === "done" && (
                <p className="mt-2 text-xs text-[#0f5132]">
                  Qeydiyyat alındı! Yeni bank formatları və buraxılışlardan
                  xəbərdar olacaqsınız.
                </p>
              )}
              {nlStatus === "error" && (
                <p className="mt-2 text-xs text-[#be123c]">
                  Zəhmət olmasa düzgün e-poçt ünvanı daxil edin.
                </p>
              )}
            </div>
          </div>

          {/* Right Bento Card: WebGL2 Drifting Emerald Mist + Giant Measured Inspectable Wordmark */}
          <div
            ref={panelRef}
            className="machines-hello-panel relative isolate flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[28px] border border-[#e6e4dd] p-6 sm:min-h-[430px] sm:p-7 lg:col-span-7"
          >
            <canvas
              ref={mistRef}
              aria-hidden="true"
              className="machines-mist absolute -z-10 block"
            />
            <div
              aria-hidden="true"
              className="machines-panel-grain pointer-events-none absolute inset-0 -z-10"
            />
            <canvas
              ref={overlayRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
            />

            {/* Top bar inside WebGL panel */}
            <div
              ref={dummyCardRef}
              className="relative z-20 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="machines-glass-chip inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 text-xs">
                <span
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  className="text-white/95"
                >
                  {EMAIL}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-100 transition hover:bg-white/25"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              <img
                src="/icons/3d/star.png"
                alt=""
                aria-hidden="true"
                width={48}
                height={48}
                className="h-12 w-12 select-none object-contain pointer-events-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]"
              />
            </div>

            {/* Giant Measured SVG Wordmark ("Sıfıra / endir.") with Inspect Mode */}
            <div className="relative z-0 my-4 flex-1 min-h-[190px]">
              <svg
                ref={svgRef}
                viewBox={viewBox}
                preserveAspectRatio="xMinYMax meet"
                data-in={layout ? "" : undefined}
                className="machines-gw absolute inset-0 block h-full w-full overflow-visible font-machines-display"
                fontSize={FS}
                fontWeight={700}
              >
                <defs>
                  {CONTACT.word.map((_, li) => (
                    <linearGradient
                      key={li}
                      id={`sf-gw-fill-${li}`}
                      gradientUnits="userSpaceOnUse"
                      x1="0"
                      y1={li * LEAD * FS - FS * 0.74}
                      x2="0"
                      y2={li * LEAD * FS + FS * 0.24}
                    >
                      <stop offset="0" stopColor="#ffffff" stopOpacity="0.97" />
                      <stop
                        offset="0.55"
                        stopColor="#ecfdf5"
                        stopOpacity="0.9"
                      />
                      <stop
                        offset="1"
                        stopColor="#a7f3d0"
                        stopOpacity="0.82"
                      />
                    </linearGradient>
                  ))}
                  <radialGradient id="sf-gw-k">
                    <stop offset="0" stopColor="#000" />
                    <stop offset="0.5" stopColor="#000" />
                    <stop offset="1" stopColor="#000" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="sf-gw-w">
                    <stop offset="0" stopColor="#fff" />
                    <stop offset="0.5" stopColor="#fff" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                  </radialGradient>
                  <mask
                    id="sf-gw-hide"
                    maskUnits="userSpaceOnUse"
                    {...maskRect}
                  >
                    <rect {...maskRect} fill="#fff" />
                    <circle
                      ref={hideRef}
                      cx={-9999}
                      cy={-9999}
                      r={0}
                      fill="url(#sf-gw-k)"
                    />
                  </mask>
                  <mask
                    id="sf-gw-show"
                    maskUnits="userSpaceOnUse"
                    {...maskRect}
                  >
                    <circle
                      ref={showRef}
                      cx={-9999}
                      cy={-9999}
                      r={0}
                      fill="url(#sf-gw-w)"
                    />
                  </mask>
                </defs>

                {CONTACT.word.map((line, li) => (
                  <text
                    key={li}
                    ref={(el) => {
                      measureRefs.current[li] = el;
                    }}
                    x={0}
                    y={li * LEAD * FS}
                    letterSpacing="-0.035em"
                    visibility="hidden"
                  >
                    {line}
                  </text>
                ))}

                <a
                  href={`mailto:${EMAIL}`}
                  aria-label={`Sıfıra endir. E-poçt ${EMAIL}`}
                  className="cursor-crosshair"
                >
                  <g mask="url(#sf-gw-hide)">
                    {glyphs.map((g) => (
                      <text
                        key={`f${g.i}`}
                        x={g.x}
                        y={g.y}
                        fill={`url(#sf-gw-fill-${g.line})`}
                      >
                        {g.ch}
                      </text>
                    ))}
                  </g>
                  <g mask="url(#sf-gw-show)">
                    {glyphs.map((g) => (
                      <text
                        key={`o${g.i}`}
                        x={g.x}
                        y={g.y}
                        className="machines-gw-ants"
                        style={
                          { "--dash": `${gap.toFixed(2)}px` } as CSSProperties
                        }
                        fill="rgba(255, 255, 255, 0.06)"
                        stroke="#a7f3d0"
                        strokeOpacity={0.92}
                        strokeWidth={dot}
                        strokeDasharray={`0 ${gap.toFixed(2)}`}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {g.ch}
                      </text>
                    ))}
                  </g>
                </a>
              </svg>
            </div>

            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-100/80">
              <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                KURSORU YAZININ ÜZƏRİNDƏ GƏZDİR · INSPECT MODE
              </span>
              <span>Instagram · Telegram · LinkedIn</span>
            </div>

            <div
              ref={chipRef}
              aria-hidden="true"
              className="machines-inspect-chip pointer-events-none absolute top-0 left-0 z-30 rounded-md border border-white/[0.12] bg-[#041410]/80 px-2 py-1 font-machines-mono text-[10.5px] whitespace-pre text-[#d1fae5] opacity-0 backdrop-blur-md"
            />
          </div>
        </div>

        {/* ROW 2: Baseten Technical Monolith 4-Column Sitemap (grid-cols-2 on mobile) */}
        <div className="grid grid-cols-2 gap-6 rounded-[24px] border border-[#e6e4dd] bg-white p-6 sm:grid-cols-4 sm:p-7">
          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <div
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                className="mb-3.5 inline-block w-full rounded-md bg-[#f2f0ea] px-2.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#0f5132]"
              >
                {col.title}
              </div>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-[#57534e] transition hover:text-[#111315]"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-[#57534e] transition hover:text-[#111315]"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* ROW 3: Bottom Hairline Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e4dd] pt-5 text-xs text-[#78716c]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-[#44403c]">
              © 2026 Sifira
            </span>
            <span>·</span>
            <span>Bakıda hazırlanıb</span>
            <span>·</span>
            <span>0 ₼ Açıq Beta</span>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4dd] bg-[#f2f0ea] px-3.5 py-1.5 text-xs font-medium text-[#44403c] transition hover:border-[#0f5132]/35 hover:text-[#111315]"
          >
            Yuxarı qayıt
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
