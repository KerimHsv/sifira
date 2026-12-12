"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "sifira_pwa_banner_dismissed_v1";

export default function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register minimal service worker for PWA installability
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (standalone) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;

    const ua = navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);
    if (iosDevice) setDismissed(false);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  if (dismissed || (!deferredPrompt && !isIos)) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDismissed(true);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0f5132]/20 bg-[#eef6f1] px-4 py-2.5 text-xs text-[#111315] md:hidden">
      <div className="flex items-center gap-2.5">
        <Smartphone className="h-4 w-4 shrink-0 text-[#0f5132]" />
        <div>
          <strong className="font-semibold">
            Sifira-nı telefona tətbiq kimi yüklə
          </strong>
          {isIos ? (
            <p className="mt-0.5 text-[11px] text-[#44403c]">
              Safari-də <Share className="inline h-3 w-3 text-[#0f5132]" />{" "}
              <strong>Paylaş</strong> → <strong>Ana ekrana əlavə et</strong> bas.
            </p>
          ) : (
            <p className="mt-0.5 text-[11px] text-[#44403c]">
              1 toxunuşla aç, xərclərini 4 saniyəyə qeyd et.
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="inline-flex items-center gap-1 rounded-full bg-[#0f5132] px-3 py-1.5 text-[11px] font-bold text-white"
          >
            <Download className="h-3 w-3" />
            Yüklə
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Bağla"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#57534e] hover:bg-white/60"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
