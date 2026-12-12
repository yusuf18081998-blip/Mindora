"use client";

import { postJson } from "@/lib/api-client";

import { useMemo, useState } from "react";
import { Download, FileDown, Loader2, Presentation, Sparkles, Save } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import { SLIDE_STYLES, type SlideStyle } from "@/lib/slide-styles";
import { useLibrary } from "@/lib/use-library";
import { cn, uid } from "@/lib/utils";
import type { Deck, Slide, SlideLayout } from "@/lib/types";
import { exportDeckPptx } from "@/lib/export/pptx";
import { exportDeckPdf } from "@/lib/export/pdf";

interface OutlineItem {
  title: string;
  layout: SlideLayout;
}

const DEFAULT_OUTLINE: OutlineItem[] = [];

export default function SlidesPage() {
  const { t, lang } = useI18n();
  const { save } = useLibrary();

  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(8);
  const [audience, setAudience] = useState("Talabalar");
  const [styleId, setStyleId] = useState(SLIDE_STYLES[0].id);

  const [outline, setOutline] = useState<OutlineItem[]>(DEFAULT_OUTLINE);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [active, setActive] = useState(0);

  const [loading, setLoading] = useState<"" | "outline" | "slides">("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [mock, setMock] = useState<null | "no-key" | "ai-error">(null);

  const style: SlideStyle = useMemo(
    () => SLIDE_STYLES.find((s) => s.id === styleId) || SLIDE_STYLES[0],
    [styleId]
  );

  async function makeOutline() {
    if (topic.trim().length < 2) {
      setError(lang === "ru" ? "Введите тему" : lang === "en" ? "Enter a topic" : "Mavzuni kiriting");
      return;
    }
    setError("");
    setSaved(false);
    setLoading("outline");
    try {
      const res = await postJson("/api/ai/slides", { mode: "outline", topic, count, lang, audience });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xato");
      setOutline(data.items || []);
      setSlides([]);
      setMock(data.source === "mock" ? (data.reason === "ai-error" ? "ai-error" : "no-key") : null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xato yuz berdi");
    } finally {
      setLoading("");
    }
  }

  async function makeSlides() {
    setLoading("slides");
    setError("");
    setSaved(false);
    try {
      const res = await postJson("/api/ai/slides", { mode: "full", topic, lang, audience, outline });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xato");
      setSlides(data.slides || []);
      setActive(0);
      setMock(data.source === "mock" ? (data.reason === "ai-error" ? "ai-error" : "no-key") : null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xato yuz berdi");
    } finally {
      setLoading("");
    }
  }

  function deck(): Deck {
    return {
      id: uid("deck"),
      kind: "slides",
      topic: topic.trim(),
      styleId,
      language: lang,
      audience,
      slides,
      createdAt: new Date().toISOString(),
    };
  }

  function saveDeck() {
    const d = deck();
    save({ id: d.id, type: "slides", title: d.topic, createdAt: d.createdAt, item: d });
    setSaved(true);
  }

  const current = slides[active];

  return (
    <>
      <PageHeader title={t("slides.title")} subtitle={t("slides.subtitle")} />

      <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
        {/* ------------------------ SOZLAMALAR ------------------------ */}
        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs text-white">
                1
              </span>
              {t("slides.step1")}
            </h2>

            <div>
              <Label htmlFor="topic">{t("common.topic")}</Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Masalan: Sun'iy intellekt asoslari"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="count">{t("common.slides")}</Label>
                <Select
                  id="count"
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                >
                  {[5, 8, 10, 12, 15, 20, 25].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="audience">{t("common.audience")}</Label>
                <Input
                  id="audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                />
              </div>
            </div>

            <div>
              <Label>{t("common.style")}</Label>
              <div className="grid grid-cols-2 gap-2">
                {SLIDE_STYLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyleId(s.id)}
                    className={cn(
                      "rounded-xl border p-2 text-left transition",
                      styleId === s.id
                        ? "border-brand-500 ring-2 ring-brand-100"
                        : "border-ink-200 hover:border-brand-300"
                    )}
                  >
                    <span className={cn("mb-1 block h-8 rounded-lg", s.bg)} />
                    <span className="text-[11px] font-semibold text-ink-700">
                      {s.name[lang]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <Button className="w-full" onClick={makeOutline} disabled={loading !== ""}>
              {loading === "outline" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {t("slides.makeOutline")}
            </Button>
            {error && <p className="text-sm font-medium text-rose-600">{error}</p>}
            {mock && (
              <p className="text-xs text-amber-600">
                {t(mock === "ai-error" ? "ai.mock.error" : "ai.mock.noKey")}
              </p>
            )}
          </Card>

          {outline.length > 0 && (
            <Card className="space-y-3 p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs text-white">
                  2
                </span>
                {t("slides.step2")}
              </h2>
              <ul className="space-y-2">
                {outline.map((item, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-5 shrink-0 text-xs font-bold text-ink-400">{i + 1}</span>
                    <Input
                      value={item.title}
                      onChange={(e) => {
                        const next = [...outline];
                        next[i] = { ...next[i], title: e.target.value };
                        setOutline(next);
                      }}
                      className="h-9 text-sm"
                    />
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                variant="gradient"
                onClick={makeSlides}
                disabled={loading !== ""}
              >
                {loading === "slides" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Presentation className="h-4 w-4" />
                )}
                {t("slides.makeSlides")}
              </Button>
            </Card>
          )}
        </div>

        {/* -------------------------- NATIJA -------------------------- */}
        <div className="space-y-5">
          {slides.length === 0 ? (
            <Card className="grid min-h-[420px] place-items-center p-8 text-center">
              <div className="max-w-sm space-y-3">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                  <Presentation className="h-7 w-7" />
                </div>
                <p className="text-sm text-ink-500">{t("slides.subtitle")}</p>
              </div>
            </Card>
          ) : (
            <>
              <Card className="space-y-3 p-4">
                <div
                  className={cn(
                    "flex min-h-[280px] flex-col justify-center rounded-xl p-8",
                    style.bg,
                    style.text
                  )}
                >
                  <h3 className="text-2xl font-bold leading-tight sm:text-3xl">
                    {current?.title}
                  </h3>
                  {current?.subtitle && (
                    <p className={cn("mt-2 text-sm", style.muted)}>{current.subtitle}</p>
                  )}
                  <ul className="mt-4 space-y-2">
                    {current?.bullets.map((b, i) => (
                      <li key={i} className="flex gap-2 text-sm sm:text-base">
                        <span className={cn("mt-2 h-1.5 w-1.5 shrink-0 rounded-full", style.bar)} />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActive((a) => Math.max(0, a - 1))}
                      disabled={active === 0}
                    >
                      {t("common.prev")}
                    </Button>
                    <span className="text-xs font-semibold text-ink-500">
                      {active + 1} / {slides.length}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActive((a) => Math.min(slides.length - 1, a + 1))}
                      disabled={active === slides.length - 1}
                    >
                      {t("common.next")}
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="soft" onClick={saveDeck}>
                      <Save className="h-4 w-4" />
                      {saved ? t("slides.saved") : t("common.save")}
                    </Button>
                    <Button size="sm" onClick={() => exportDeckPptx(deck())}>
                      <Download className="h-4 w-4" />
                      {t("slides.exportPptx")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => exportDeckPdf(deck())}>
                      <FileDown className="h-4 w-4" />
                      {t("slides.exportPdf")}
                    </Button>
                  </div>
                </div>

                {current?.notes && (
                  <div className="rounded-xl bg-ink-50 p-3">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink-500">
                      {t("slides.notes")}
                    </p>
                    <p className="mt-1 text-sm text-ink-700">{current.notes}</p>
                  </div>
                )}
              </Card>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => setActive(i)}
                    className={cn(
                      "rounded-xl border p-2 text-left transition",
                      i === active
                        ? "border-brand-500 ring-2 ring-brand-100"
                        : "border-ink-200 hover:border-brand-300"
                    )}
                  >
                    <span
                      className={cn("mb-2 flex h-16 items-end rounded-lg p-2", style.bg, style.text)}
                    >
                      <span className="line-clamp-2 text-[10px] font-bold leading-tight">
                        {s.title}
                      </span>
                    </span>
                    <span className="line-clamp-1 text-[11px] font-semibold text-ink-600">
                      {i + 1}. {s.title}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
