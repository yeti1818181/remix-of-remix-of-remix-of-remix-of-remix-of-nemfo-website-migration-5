import React, { useEffect, useState } from "react";
import { Users, X } from "lucide-react";
import { Link, useLocation } from "@/lib/wouter";
import { isBannerSnoozed } from "@/lib/install-app";

const KOMUNITAS_BANNER_KEY = "nempo-komunitas-banner-dismissed-at";

/**
 * Bottom strip inviting visitors to register for Kala Muda Community.
 * Sits just above the bottom menu, slides in after the opening splash, and
 * stays hidden for a while once the visitor closes it.
 */
export function InstallAppBanner() {
  const [location] = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let dismissedAt: number | null = null;
    try {
      const raw = localStorage.getItem(KOMUNITAS_BANNER_KEY);
      dismissedAt = raw ? Number(raw) : null;
    } catch { /* storage blocked: still show */ }
    if (isBannerSnoozed(dismissedAt, Date.now())) return;
    // Wait for the opening splash to finish before sliding in.
    const t = window.setTimeout(() => setVisible(true), 2800);
    return () => window.clearTimeout(t);
  }, []);

  const dismiss = () => {
    setVisible(false);
    try { localStorage.setItem(KOMUNITAS_BANNER_KEY, String(Date.now())); } catch { /* ignore */ }
  };

  if (!visible || location.startsWith("/recruitment")) return null;

  return (
    <div
      role="region"
      aria-label="Daftar Kala Muda Community"
      className="install-app-banner mx-auto mb-2 flex max-w-md md:max-w-xl items-center gap-3 rounded-[20px] py-2 pl-2 pr-2.5 shadow-[0_10px_28px_rgba(21,48,74,0.16)] backdrop-blur-xl"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Tutup"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full install-app-banner-muted transition-colors"
      >
        <X className="h-4 w-4" strokeWidth={2.25} />
      </button>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center install-app-banner-icon rounded-[12px] install-app-banner-title">
        <Users className="h-6 w-6" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate install-app-banner-title text-[13px] font-black">Gabung Kala Muda Community</p>
        <p className="truncate install-app-banner-muted text-[11px] font-medium">Gratis · isi formulir 1 menit</p>
      </div>
      <Link
        href="/recruitment"
        className="shrink-0 rounded-full install-app-banner-cta px-4 py-2 text-[12px] font-black shadow-sm transition-transform active:scale-95"
      >
        Daftar
      </Link>
    </div>
  );
}
