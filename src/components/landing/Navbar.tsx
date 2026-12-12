"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Menu, X, ArrowRight } from "lucide-react";

const FEATURE_ITEMS = [
  {
    title: "Xırda Pul Yığımı",
    desc: "Xərclərdən qalan qəpiklərlə borcunu azalt",
    href: "#how-it-works",
    icon: "/icons/3d/coin.png",
  },
  {
    title: "Abunəlik İdarəetməsi",
    desc: "Netflix, Spotify, ChatGPT — yenilənmə xəbərdarlığı",
    href: "/app",
    icon: "/icons/3d/bell.png",
    badge: "Yeni",
  },
  {
    title: "Borc Bağlama Planı",
    desc: "Hansı krediti əvvəl bağlamaq sərfəlidir — canlı gör",
    href: "/app",
    icon: "/icons/3d/chart.png",
  },
  {
    title: "0 ₼ AI Köməkçi",
    desc: "Borc və xərclərini analiz edən pulsuz məsləhətçi",
    href: "/app",
    icon: "/icons/3d/bulb.png",
  },
];

export default function Navbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="absolute top-0 left-0 right-0 z-50">
      {/* Slim Announcement Strip (Evervault / Mora pattern) */}
      <div className="border-b border-[#e6e4dd] bg-[#f7f6f2]/88 backdrop-blur-md">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-center gap-2 px-4 text-center text-[11.5px] text-[#44403c]">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[#0f5132]" />
          <span className="truncate">
            <strong className="font-semibold text-[#111315]">
              Sifira Açıq Beta
            </strong>{" "}
            — 0 ₼ qeydiyyatsız başla · AZN yuvarlaqlaşdırma və abunəlik nəzarəti
          </span>
          <Link
            href="/register"
            className="hidden shrink-0 items-center gap-1 font-semibold text-[#0f5132] transition hover:text-[#0f5132] sm:inline-flex"
          >
            İndi pulsuz başla
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Main 3-Zone Bar (64px height) */}
      <motion.nav
        aria-label="Əsas naviqasiya"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        {/* Left: Compact Mark + Wordmark */}
        <Link
          href="/"
          aria-label="Sifira ana səhifə"
          className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 rounded-lg"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="14" cy="14" r="10.5" stroke="#111315" strokeWidth="2.1" />
            <path
              d="M8.5 19.5L19.5 8.5"
              stroke="#0f5132"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </svg>
          <span
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "17px",
              fontWeight: 700,
              letterSpacing: "-0.025em",
            }}
            className="text-[#111315]"
          >
            Sifira
          </span>
        </Link>

        {/* Center: Warm Frosted Pill */}
        <div
          ref={dropdownRef}
          className="relative hidden items-center gap-1 rounded-full border border-[#e6e4dd] bg-white/90 p-1.5 shadow-[0_2px_10px_rgba(17,19,21,0.05)] backdrop-blur-md md:flex"
        >
          <button
            type="button"
            aria-expanded={dropdownOpen}
            onClick={() => setDropdownOpen((o) => !o)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition ${
              dropdownOpen
                ? "bg-[#eceae3] text-[#111315]"
                : "text-[#44403c] hover:bg-[#f2f0ea] hover:text-[#111315]"
            }`}
          >
            İmkanlar
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                dropdownOpen ? "rotate-180 text-[#0f5132]" : "text-[#57534e]"
              }`}
            />
          </button>

          <a
            href="#how-it-works"
            className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[#44403c] transition hover:bg-[#f2f0ea] hover:text-[#111315]"
          >
            Necə işləyir
          </a>

          <Link
            href="/app"
            className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[#44403c] transition hover:bg-[#f2f0ea] hover:text-[#111315]"
          >
            Canlı Tətbiq
          </Link>

          <a
            href="#contact"
            className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-[#44403c] transition hover:bg-[#f2f0ea] hover:text-[#111315]"
          >
            Əlaqə
          </a>

          {/* Fey-Style Compact Structured Glass Dropdown */}
          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-[calc(100%+10px)] left-0 w-80 rounded-2xl border border-[#e6e4dd] bg-white p-2 shadow-[0_20px_50px_-12px_rgba(17,19,21,0.16)]"
              >
                <div className="border-b border-[#e6e4dd] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#57534e]">
                  Sifira Alətləri
                </div>
                <div className="mt-1 space-y-0.5">
                  {FEATURE_ITEMS.map((item) => {
                    const inner = (
                      <>
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e6e4dd] bg-[#f2f0ea]">
                          <img
                            src={item.icon}
                            alt=""
                            aria-hidden="true"
                            width={28}
                            height={28}
                            className="h-7 w-7 select-none object-contain pointer-events-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-semibold text-[#111315]">
                              {item.title}
                            </span>
                            {item.badge && (
                              <span className="rounded-full bg-[#dff0e7] px-1.5 py-0.5 text-[10px] font-semibold text-[#0f5132]">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-[#57534e]">
                            {item.desc}
                          </p>
                        </div>
                      </>
                    );

                    return item.href.startsWith("/") ? (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-white/[0.07]"
                      >
                        {inner}
                      </Link>
                    ) : (
                      <a
                        key={item.title}
                        href={item.href}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-white/[0.07]"
                      >
                        {inner}
                      </a>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Max 2 Actions (Ghost + High-Contrast Pill CTA) + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="hidden rounded-full px-3.5 py-2 text-[13.5px] font-medium text-[#44403c] transition hover:text-[#111315] md:inline-flex"
          >
            Daxil ol
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13.5px] font-semibold text-[#05070c] shadow-[0_4px_18px_rgba(0,0,0,0.28)] transition hover:bg-emerald-300"
          >
            İndi pulsuz başla
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Menyunu bağla" : "Menyunu aç"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dcd9cf] bg-[#070b12]/70 text-[#111315] backdrop-blur-md md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </motion.nav>

      {/* Full-Screen Dark Frosted Mobile Drawer (Evervault / Cloudflare pattern) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-white/95 p-5 backdrop-blur-xl md:hidden"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#e6e4dd] pb-4">
                <span className="text-lg font-bold text-[#111315]">Sifira</span>
                <button
                  type="button"
                  aria-label="Bağla"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#dcd9cf] text-[#111315]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 divide-y divide-[#e6e4dd]">
                {FEATURE_ITEMS.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.icon}
                        alt=""
                        aria-hidden="true"
                        width={32}
                        height={32}
                        className="h-8 w-8 object-contain"
                      />
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#111315]">
                          {item.title}
                          {item.badge && (
                            <span className="rounded-full bg-[#dff0e7] px-1.5 py-0.5 text-[10px] text-[#0f5132]">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#57534e]">{item.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#78716c]" />
                  </Link>
                ))}
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-4 text-sm font-semibold text-[#111315]"
                >
                  Əlaqə
                  <ArrowRight className="h-4 w-4 text-[#78716c]" />
                </a>
              </div>
            </div>

            <div className="space-y-2.5">
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0f5132] py-3.5 text-sm font-semibold text-white"
              >
                İndi pulsuz başla
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-full border border-[#dcd9cf] py-3 text-xs font-medium text-[#44403c]"
              >
                Artıq bir hesabın var? Daxil ol
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
