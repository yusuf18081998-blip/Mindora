"use client";

import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Gamepad2,
  GraduationCap,
  ListChecks,
  Presentation,
  Radio,
  Sparkles,
  Wand2,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { useLibrary, useStats } from "@/lib/use-library";
import { formatDate } from "@/lib/utils";
import type { Lang } from "@/lib/types";

interface Tool {
  href: string;
  key: string;
  icon: typeof Presentation;
  desc: Record<Lang, string>;
  color: string;
}

const TOOLS: Tool[] = [
  {
    href: "/slides",
    key: "nav.slides",
    icon: Presentation,
    desc: {
      uz: "Mavzu → reja → 25 tagacha slayd, spiker eslatmalari va PPTX fayl.",
      ru: "Тема → план → до 25 слайдов, заметки докладчика и файл PPTX.",
      en: "Topic → outline → up to 25 slides, speaker notes and a PPTX file.",
    },
    color: "from-indigo-500 to-violet-600",
  },
  {
    href: "/documents",
    key: "nav.documents",
    icon: FileText,
    desc: {
      uz: "Referat, mustaqil ish va kurs ishi: kirish, boblar, xulosa, adabiyotlar.",
      ru: "Реферат, самостоятельная и курсовая: введение, главы, выводы, литература.",
      en: "Referat, coursework and essays: intro, chapters, conclusion, references.",
    },
    color: "from-sky-500 to-blue-600",
  },
  {
    href: "/tests",
    key: "nav.tests",
    icon: ListChecks,
    desc: {
      uz: "Fan bo'yicha testlar, imtihon taymeri va xatolarni AI tahlili.",
      ru: "Тесты по предметам, таймер экзамена и AI-разбор ошибок.",
      en: "Subject tests, exam timer and AI mistake analysis.",
    },
    color: "from-emerald-500 to-teal-600",
  },
  {
    href: "/games",
    key: "nav.games",
    icon: Gamepad2,
    desc: {
      uz: "Bilim dueli, 60 soniya, juftini top, tez matematika.",
      ru: "Дуэль знаний, 60 секунд, найди пару, быстрая математика.",
      en: "Knowledge duel, 60 seconds, match pairs, quick math.",
    },
    color: "from-amber-500 to-orange-600",
  },
  {
    href: "/live",
    key: "nav.live",
    icon: Radio,
    desc: {
      uz: "6 belgili kod bilan butun sinf uchun jonli Kahoot o'yini.",
      ru: "Живая игра Kahoot для всего класса по 6-значному коду.",
      en: "Live Kahoot game for the whole class with a 6-character code.",
    },
    color: "from-rose-500 to-pink-600",
  },
  {
    href: "/tools",
    key: "nav.tools",
    icon: Wand2,
    desc: {
      uz: "IELTS Writing tekshiruvi, masala yechuvchi, CV va titul varaq.",
      ru: "Проверка IELTS Writing, решатель задач, CV и титульный лист.",
      en: "IELTS Writing checker, problem solver, CV and title page.",
    },
    color: "from-violet-500 to-purple-600",
  },
  {
    href: "/teacher",
    key: "nav.teacher",
    icon: GraduationCap,
    desc: {
      uz: "Dars rejasi, javoblar kaliti bilan test va tarqatma varaq.",
      ru: "План урока, тест с ключами и раздаточный материал.",
      en: "Lesson plan, test with answer key and worksheets.",
    },
    color: "from-cyan-500 to-sky-600",
  },
];

export default function DashboardPage() {
  const { t, lang } = useI18n();
  const { items } = useLibrary();
  const stats = useStats();

  const slides = items.filter((i) => i.type === "slides").length;
  const docs = items.filter((i) => i.type === "document").length;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t("dash.hello")}
        subtitle={t("dash.subtitle")}
        actions={
          <>
            <Link
              href="/slides"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-pop transition hover:bg-brand-700"
            >
              <Sparkles className="h-4 w-4" />
              {t("dash.newSlides")}
            </Link>
            <Link
              href="/documents"
              className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-300 hover:text-brand-700"
            >
              <FileText className="h-4 w-4" />
              {t("dash.newDoc")}
            </Link>
          </>
        }
      />

      {/* Katta gradient banner */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-violet-700 to-fuchsia-700 p-6 text-white shadow-pop sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-fuchsia-300/20 blur-3xl" />
        <div className="relative max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
            <Sparkles className="h-3.5 w-3.5" /> AI assistant
          </span>
          <h2 className="mt-4 text-2xl font-extrabold leading-snug sm:text-3xl">
            {lang === "ru"
              ? "Презентация, реферат или тест — за минуту"
              : lang === "en"
              ? "A presentation, essay or test — in a minute"
              : "Taqdimot, referat yoki test — bir daqiqada"}
          </h2>
          <p className="mt-2 text-sm text-white/80">
            {lang === "ru"
              ? "Введите тему, отредактируйте план и скачайте готовый файл."
              : lang === "en"
              ? "Enter a topic, edit the outline and download the ready file."
              : "Mavzuni kiriting, rejani tahrirlang va tayyor faylni yuklab oling."}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/slides"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-50"
            >
              <Presentation className="h-4 w-4" />
              {t("dash.newSlides")}
            </Link>
            <Link
              href="/live"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <Radio className="h-4 w-4" />
              {t("nav.live")}
            </Link>
          </div>
        </div>
      </div>

      {/* Statistika */}
      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: t("dash.stats.decks"), value: slides, icon: Presentation },
          { label: t("dash.stats.docs"), value: docs, icon: FileText },
          { label: t("dash.stats.tests"), value: stats.tests, icon: ListChecks },
          { label: t("dash.stats.games"), value: stats.games, icon: Gamepad2 },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="flex items-center gap-3 p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xl font-extrabold leading-none text-ink-900">
                  {s.value}
                </p>
                <p className="mt-1 truncate text-[11px] font-medium text-ink-500">
                  {s.label}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Asboblar */}
      <h2 className="mb-3 text-lg font-bold text-ink-900">{t("dash.tools")}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link key={tool.href} href={tool.href} className="group">
              <Card className="h-full p-5 transition group-hover:-translate-y-0.5 group-hover:shadow-pop">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${tool.color} text-white shadow-sm`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 flex items-center gap-1 text-sm font-bold text-ink-900">
                  {t(tool.key)}
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">
                  {tool.desc[lang]}
                </p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* So'nggi ishlar */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink-900">{t("dash.recent")}</h2>
          <Link
            href="/library"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            {t("nav.library")} →
          </Link>
        </div>
        {items.length === 0 ? (
          <Card className="p-6 text-center text-sm text-ink-500">
            {t("dash.empty")}
          </Card>
        ) : (
          <div className="space-y-2">
            {items.slice(0, 4).map((entry) => (
              <Card
                key={entry.id}
                className="flex items-center gap-3 p-3.5 transition hover:border-brand-300"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-100 text-ink-600">
                  {entry.type === "slides" ? (
                    <Presentation className="h-4 w-4" />
                  ) : (
                    <FileText className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">
                    {entry.title}
                  </p>
                  <p className="text-[11px] text-ink-400">
                    {formatDate(entry.createdAt)}
                  </p>
                </div>
                <Link
                  href={entry.type === "slides" ? "/slides" : "/documents"}
                  className="rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-600 transition hover:border-brand-300 hover:text-brand-700"
                >
                  {t("common.edit")}
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[12px] leading-relaxed text-amber-800">
        <b>{t("honesty.title")}:</b> {t("honesty.text")}
      </div>
    </div>
  );
}
