"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Library,
  Menu,
  Presentation,
  FileText,
  ListChecks,
  Gamepad2,
  Radio,
  Sparkles,
  GraduationCap,
  Wand2,
  ShieldAlert,
  X,
  LogOut,
} from "lucide-react";
import { LANGS, useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/types";

const GROUPS = [
  {
    titleKey: "nav.section.learn",
    items: [
      { href: "/home", key: "nav.dashboard", icon: LayoutDashboard },
      { href: "/tests", key: "nav.tests", icon: ListChecks },
      { href: "/library", key: "nav.library", icon: Library },
    ],
  },
  {
    titleKey: "nav.section.create",
    items: [
      { href: "/slides", key: "nav.slides", icon: Presentation },
      { href: "/document", key: "nav.documents", icon: FileText },
      { href: "/tools", key: "nav.tools", icon: Wand2 },
      { href: "/teacher", key: "nav.teacher", icon: GraduationCap },
    ],
  },
  {
    titleKey: "nav.section.play",
    items: [
      { href: "/games", key: "nav.games", icon: Gamepad2 },
      { href: "/live", key: "nav.live", icon: Radio },
    ],
  },
];

function LangSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useI18n();
  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-xl border border-ink-200 bg-white p-1",
        compact && "gap-0.5 p-0.5"
      )}
    >
      {LANGS.map((l) => (
        <button
          key={l.id}
          onClick={() => setLang(l.id as Lang)}
          className={cn(
            "rounded-lg px-2.5 py-1 text-xs font-bold transition",
            lang === l.id
              ? "bg-brand-600 text-white"
              : "text-ink-500 hover:bg-ink-100"
          )}
          title={l.label}
        >
          {l.flag}
        </button>
      ))}
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {GROUPS.map((group) => (
        <div key={group.titleKey}>
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-400">
            {t(group.titleKey)}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active =
                item.href === "/home"
                  ? pathname === "/home"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                      active
                        ? "bg-brand-50 text-brand-700"
                        : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-[18px] w-[18px]",
                        active ? "text-brand-600" : "text-ink-400 group-hover:text-ink-600"
                      )}
                    />
                    {t(item.key)}
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-500" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Kim tizimga kirganini va "Chiqish" tugmasini ko'rsatadi. */
function UserChip() {
  const { session, signOut } = useAuth();
  if (!session) return null;

  const label = session.email || "Mehmon";
  return (
    <div className="mx-3 mb-2 flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-2.5 py-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-fuchsia-600 text-xs font-extrabold text-white">
        {(session.email ? session.email[0] : "M").toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[11px] font-bold text-ink-700">{label}</span>
        <span className="block text-[10px] text-ink-400">
          {session.guest ? "Sinov rejimi" : "Tasdiqlangan email"}
        </span>
      </span>
      <button
        onClick={signOut}
        title="Chiqish"
        aria-label="Chiqish"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-red-600"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Telefonda pastdagi tez menyu — ilovaga o'xshash boshqaruv. */
function BottomNav({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const items = [
    { href: "/home", key: "nav.dashboard", icon: LayoutDashboard },
    { href: "/slides", key: "nav.slides", icon: Presentation },
    { href: "/tests", key: "nav.tests", icon: ListChecks },
    { href: "/library", key: "nav.library", icon: Library },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around border-t border-ink-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {items.map((item) => {
        const active = item.href === "/home" ? pathname === "/home" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-bold transition",
              active ? "text-brand-700" : "text-ink-400"
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="max-w-full truncate px-1">{t(item.key)}</span>
          </Link>
        );
      })}
      <button
        onClick={onMenu}
        className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-bold text-ink-400"
      >
        <Menu className="h-5 w-5" />
        <span>Yana</span>
      </button>
    </nav>
  );
}

/** Ilova hozir haqiqiy AI bilan yoki demo (mock) javoblar bilan ishlayotganini ko'rsatadi. */
function ModeBadge() {
  const { lang } = useI18n();
  // null = hali javob kelmadi, shuning uchun hech narsa ko'rsatmaymiz
  const [mode, setMode] = useState<{ real: boolean; provider: string } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/ai/status")
      .then((res) => res.json())
      .then((data) => {
        if (alive) setMode({ real: !!data.real, provider: String(data.provider || "mock") });
      })
      .catch(() => {
        if (alive) setMode({ real: false, provider: "mock" });
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!mode) return null;

  const text = mode.real
    ? { uz: "Haqiqiy AI", ru: "Реальный ИИ", en: "Real AI" }[lang]
    : { uz: "Demo rejim", ru: "Демо-режим", en: "Demo mode" }[lang];

  return (
    <div
      className={cn(
        "mx-3 mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-bold",
        mode.real
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-ink-200 bg-ink-50 text-ink-500"
      )}
      title={mode.real ? `AI_PROVIDER=${mode.provider}` : "Kalit topilmadi — namunali javoblar"}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          mode.real ? "bg-emerald-500" : "bg-ink-400"
        )}
      />
      {text}
      {mode.real && <span className="ml-auto opacity-70">{mode.provider}</span>}
    </div>
  );
}

function Brand() {
  const { t } = useI18n();
  return (
    <Link href="/home" className="flex items-center gap-3 px-5 py-5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-mark.png" alt="Mendora logotipi" className="h-11 w-11 shrink-0 rounded-xl" />
      <span>
        <span className="block text-lg font-extrabold leading-tight tracking-tight text-ink-900">
          {t("app.name")}
        </span>
        <span className="block text-[11px] font-medium text-ink-400">
          {t("app.tagline")}
        </span>
      </span>
    </Link>
  );
}

function HonestyNote() {
  const { t } = useI18n();
  return (
    <div className="m-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-700">
        <ShieldAlert className="h-3.5 w-3.5" />
        {t("honesty.title")}
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-amber-800">
        {t("honesty.text")}
      </p>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();

  return (
    <div className="min-h-screen lg:flex">
      {/* Mobil yuqori panel */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <button
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-ink-200 text-ink-600"
          aria-label="Menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/home" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="Mendora logotipi" className="h-9 w-9 shrink-0 rounded-lg" />
          <span className="text-base font-extrabold text-ink-900">
            {t("app.name")}
          </span>
        </Link>
        <LangSwitcher compact />
      </header>

      {/* Katta ekran uchun chap menyu */}
      <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 flex-col border-r border-ink-200 bg-white/80 backdrop-blur lg:flex">
        <Brand />
        <NavList />
        <ModeBadge />
        <UserChip />
        <div className="border-t border-ink-100 p-3">
          <LangSwitcher />
        </div>
        <HonestyNote />
      </aside>

      {/* Mobil drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex h-full w-[280px] flex-col bg-white shadow-2xl animate-slide-in">
            <div className="flex items-center justify-between">
              <Brand />
              <button
                onClick={() => setOpen(false)}
                className="mr-4 flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 text-ink-500"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
            <ModeBadge />
            <UserChip />
            <div className="border-t border-ink-100 p-3">
              <LangSwitcher />
            </div>
            <HonestyNote />
          </aside>
        </div>
      )}

      <main className="min-w-0 flex-1 pb-24 lg:pb-12">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>

      <BottomNav onMenu={() => setOpen(true)} />
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  icon,
  actions,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        {icon && (
          <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white shadow-pop">
            {icon}
          </span>
        )}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-[26px]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-ink-500">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
