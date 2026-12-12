"use client";

import { postJson } from "@/lib/api-client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ListChecks, Loader2, Sparkles, Timer, Trophy, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import { TEST_SETS } from "@/lib/mock-data";
import { bumpStat } from "@/lib/use-library";
import { cn } from "@/lib/utils";
import type { TestSet } from "@/lib/types";

type Phase = "choose" | "running" | "done";

const letters = ["A", "B", "C", "D", "E"];

function clock(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TestsPage() {
  const { t } = useI18n();

  const [phase, setPhase] = useState<Phase>("choose");
  const [set, setSet] = useState<TestSet | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [left, setLeft] = useState(0);

  const [analysis, setAnalysis] = useState<Record<string, string>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const questions = set?.questions ?? [];
  const answered = answers.filter((a) => a !== null).length;

  const finish = useCallback(() => {
    setPhase("done");
    bumpStat("tests");
  }, []);

  /* Taymer: har sekundda vaqtni kamaytiradi, 0 bo'lsa testni yakunlaydi */
  useEffect(() => {
    if (phase !== "running") return;
    if (left <= 0) {
      finish();
      return;
    }
    const id = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [phase, left, finish]);

  function start(next: TestSet) {
    setSet(next);
    setAnswers(Array(next.questions.length).fill(null));
    setCurrent(0);
    setLeft(next.minutes * 60);
    setAnalysis({});
    setError("");
    setPhase("running");
  }

  function choose(option: number) {
    setAnswers((prev) => {
      const copy = [...prev];
      copy[current] = option;
      return copy;
    });
  }

  const score = useMemo(() => {
    if (!set) return 0;
    return set.questions.reduce(
      (sum, q, i) => (answers[i] === q.correct ? sum + 1 : sum),
      0,
    );
  }, [set, answers]);

  const wrong = useMemo(() => {
    if (!set) return [];
    return set.questions.filter((q, i) => answers[i] !== q.correct);
  }, [set, answers]);

  /** Har bir xato savol uchun AI'dan tushuntirish so'raydi */
  async function analyze() {
    if (!set || wrong.length === 0) return;
    setAnalyzing(true);
    setError("");
    try {
      const result: Record<string, string> = {};
      for (const q of wrong.slice(0, 4)) {
        const chosen = answers[set.questions.indexOf(q)];
        const res = await postJson("/api/ai/tools", {
          action: "explain",
          question: q.text,
          correct: q.options[q.correct],
          chosen: chosen === null ? "" : q.options[chosen],
          lang: "uz",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Xato");
        result[q.id] = String(data.explanation || "");
      }
      setAnalysis(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xato");
    } finally {
      setAnalyzing(false);
    }
  }

  /* --------------------------- 1. TEST TANLASH --------------------------- */
  if (phase === "choose") {
    return (
      <>
        <PageHeader
          title={t("tests.title")}
          subtitle={t("tests.subtitle")}
          icon={<ListChecks className="h-5 w-5" />}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {TEST_SETS.map((item) => (
            <Card key={item.id} className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-ink-900">{item.subject}</h2>
                <Badge tone="brand">{item.year}</Badge>
              </div>
              <p className="text-sm text-ink-500">
                {item.questions.length} savol · {item.minutes} daqiqa
              </p>
              <Button className="mt-auto w-full" onClick={() => start(item)}>
                <Timer className="h-4 w-4" />
                {t("tests.start")}
              </Button>
            </Card>
          ))}
        </div>
      </>
    );
  }

  /* ------------------------ 2. TEST ISHLASH JARAYONI ------------------------ */
  if (phase === "running" && set) {
    const question = questions[current];
    return (
      <>
        <PageHeader
          title={set.subject}
          subtitle={`${current + 1} / ${questions.length}`}
          icon={<ListChecks className="h-5 w-5" />}
          actions={
            <Badge tone={left < 60 ? "rose" : "slate"} className="text-sm">
              <Timer className="h-3.5 w-3.5" />
              {clock(left)}
            </Badge>
          }
        />

        <Card className="mb-4 p-5">
          <p className="text-base font-semibold text-ink-900">{question.text}</p>
        </Card>

        <div className="grid gap-2 sm:grid-cols-2">
          {question.options.map((option, i) => (
            <button
              key={i}
              onClick={() => choose(i)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-left text-sm font-medium transition",
                answers[current] === i
                  ? "border-brand-500 bg-brand-50 text-brand-800"
                  : "border-ink-200 bg-white text-ink-700 hover:border-brand-300",
              )}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink-100 text-xs font-bold">
                {letters[i]}
              </span>
              {option}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
          >
            {t("common.prev")}
          </Button>
          <p className="text-xs text-ink-500">
            Javob berilgan: {answered} / {questions.length}
          </p>
          {current < questions.length - 1 ? (
            <Button onClick={() => setCurrent((c) => c + 1)}>{t("common.next")}</Button>
          ) : (
            <Button variant="gradient" onClick={finish}>
              {t("tests.finish")}
            </Button>
          )}
        </div>
      </>
    );
  }

  /* ------------------------------ 3. NATIJA ------------------------------ */
  const percent = questions.length ? Math.round((score / questions.length) * 100) : 0;

  return (
    <>
      <PageHeader
        title={t("tests.result")}
        subtitle={`${set?.subject ?? ""} · ${percent}%`}
        icon={<Trophy className="h-5 w-5" />}
        actions={
          <Button variant="outline" onClick={() => setPhase("choose")}>
            <RotateCcw className="h-4 w-4" />
            {t("common.back")}
          </Button>
        }
      />

      <Card className="mb-4 flex flex-wrap items-center gap-6 p-5">
        <div>
          <p className="text-3xl font-extrabold text-ink-900">
            {score} <span className="text-lg text-ink-400">/ {questions.length}</span>
          </p>
          <p className="text-sm text-ink-500">{percent}% to'g'ri javob</p>
        </div>
        <div className="grid h-2 w-full max-w-sm overflow-hidden rounded-full bg-ink-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-fuchsia-600"
            style={{ width: `${percent}%` }}
          />
        </div>
      </Card>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button onClick={analyze} disabled={analyzing || wrong.length === 0}>
          {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {t("tests.analyze")}
        </Button>
        {wrong.length === 0 && <p className="text-sm font-semibold text-emerald-600">Hamma savol to'g'ri! 🎉</p>}
        {error && <p className="text-sm font-medium text-rose-600">{error}</p>}
      </div>

      <div className="space-y-3">
        {questions.map((q, i) => {
          const ok = answers[i] === q.correct;
          return (
            <Card key={q.id} className={cn("space-y-2 p-4", ok ? "border-emerald-200" : "border-rose-200")}>
              <p className="text-sm font-semibold text-ink-900">
                {i + 1}. {q.text}
              </p>
              <p className="text-sm">
                <span className="text-ink-500">To'g'ri javob: </span>
                <span className="font-semibold text-emerald-700">{q.options[q.correct]}</span>
                {!ok && answers[i] !== null && (
                  <>
                    <span className="text-ink-500"> · siz: </span>
                    <span className="font-semibold text-rose-600">{q.options[answers[i] as number]}</span>
                  </>
                )}
              </p>
              <p className="text-xs text-ink-500">{q.explanation}</p>
              {analysis[q.id] && (
                <p className="rounded-lg bg-brand-50 p-3 text-xs text-brand-800">{analysis[q.id]}</p>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
