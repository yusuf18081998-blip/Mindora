"use client";

// PWA = "Progressive Web App" — saytni brauzerdan haqiqiy dastur kabi
// o'rnatish texnologiyasi. Windows, macOS va Linux da ishlaydi.

import { useEffect, useState } from "react";

type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferred: PromptEvent | null = null;
const listeners = new Set<(canInstall: boolean) => void>();

function notify() {
  listeners.forEach((cb) => cb(!!deferred));
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/** Service worker'ni ro'yxatdan o'tkazadi va o'rnatish oynasini ushlab turadi. */
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const start = () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      };
      if (document.readyState === "complete") start();
      else window.addEventListener("load", start);
    }

    const onPrompt = (e: Event) => {
      e.preventDefault();
      deferred = e as PromptEvent;
      notify();
    };
    const onInstalled = () => {
      deferred = null;
      notify();
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return null;
}

export function useInstall() {
  const [canInstall, setCanInstall] = useState<boolean>(!!deferred);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());
    const cb = (v: boolean) => setCanInstall(v);
    listeners.add(cb);
    setCanInstall(!!deferred);
    return () => {
      listeners.delete(cb);
    };
  }, []);

  const install = async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    deferred = null;
    notify();
    if (choice?.outcome === "accepted") setInstalled(true);
    return choice?.outcome === "accepted";
  };

  return { canInstall, installed, install };
}

export function InstallAppButton({
  label = "Kompyuterga o'rnatish",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const { canInstall, installed, install } = useInstall();

  if (installed) {
    return (
      <span className={`inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-6 py-3 text-sm font-bold text-emerald-700 ${className}`}>
        ✓ Ilova allaqachon o'rnatilgan
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={install}
      disabled={!canInstall}
      title={canInstall ? "" : "Brauzeringiz bu tugmani ko'rsatmayapti — pastdagi qo'llanmani o'qing"}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all ${
        canInstall
          ? "bg-brand-600 text-white shadow-lg shadow-brand-200 hover:bg-brand-700 hover:scale-105"
          : "cursor-not-allowed border border-ink-200 bg-ink-100 text-ink-400"
      } ${className}`}
    >
      ⬇ {canInstall ? label : "Brauzerdan o'rnatish"}
    </button>
  );
}
