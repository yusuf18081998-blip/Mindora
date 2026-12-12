"use client";

import { postJson } from "@/lib/api-client";

import { useState } from "react";
import { BookOpenCheck, Bug, Loader2, PenLine, Sparkles, Wand2 } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge, Input, Label, Textarea } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Lang } from "@/lib/types";

type ToolId = "ielts" | "solution" | "explain";

interface Criterion {
  name: string;
  band: number;
  comment: string;
}

interface IeltsResult {
  band: number;
  words: number;
  sentences: number;
  criteria: Criterion[];
  errors: { text: string; fix: string; type: string }[];
  tips: string[];
}

interface SolutionResult {
  answer: string;
  steps: { title: string; body: string }[];
  tip: string;
}

const TABS: { id: ToolId; title: string; text: string; icon: typeof Wand2 }[] = [
  {
    id: "ielts",
    title: "IELTS insho tekshiruvchi",
    text: "Inshoni yozing — band, mezonlar va xatolar chiqadi.",
    icon: PenLine,
  },
  {
    id: "solution",
    title: "Masala yechuvchi",
    text: "Misolni yozing — qadamlab yechib beradi.",
    icon: Sparkles,
  },
  {
    id: "explain",
    title: "Xatoni tushuntirish",
    text: "Savol va javoblarni kiriting — nega xato ekanini aytadi.",
    icon: Bug,
  },
];

export default function ToolsPage() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState<ToolId>("ielts");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // IELTS
  const [essay, setEssay] = useState("");
  const [ielts, setIelts] = useState<IeltsResult | null>(null);

  // Masala
  const [problem, setProblem] = useState("");
  const [solution, setSolution] = useState<SolutionResult | null>(null);

  // Xato
  const [question, setQuestion] = useState("");
  const [correct, setCorrect] = useState("");
  const [chosen, setChosen] = useState("");
  const [explanation, setExplanation] = useState("");

  async function send(body: Record<string, unknown>) {
    setLoading(true);
    setError("");
    try {
      const res = await postJson("/api/ai/tools", { ...body, lang: lang as Lang });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xato yuz berdi");
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xato yuz berdi");
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function runIelts() {
    const data = await send({ action: "ielts", essay });
    if (data) setIelts(data.result as IeltsResult);
  }

  async function runSolution() {
    const data = await send({ action: "solution", problem });
    if (data) setSolution(data.result as SolutionResult);
  }

  async function runExplain() {
    const data = await send({ action: "explain", question, correct, chosen });
    if (data) setExplanation(String(data.explanation || ""));
  }

  return (
    <>
      <PageHeader
        title={t("nav.tools")}
        subtitle="IELTS, masala va xato tahlili — hammasi bitta joyda."
        icon={<Wand2 className="h-5 w-5" />}
      />

      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        {TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-xl border p-3 text-left transition",
              tab === item.id
                ? "border-brand-300 bg-brand-50"
                : "border-ink-200 bg-white hover:border-brand-200",
            )}
          >
            <span className="flex items-center gap-2 text-sm font-bold text-ink-900">
              <item.icon className="h-4 w-4" /> {item.title}
            </span>
            <span className="mt-1 block text-xs text-ink-500">{item.text}</span>
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-4 rounded-xl border border-rose-100 bg-rose-50 p-3 text-sm font-medium text-rose-700">
          {error}
        </p>
      )}

      {tab === "ielts" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-3 p-5">
            <Label>Insho matni</Label>
            <Textarea
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              placeholder="Inshongizni shu yerga yozing (kamida 20 so'z)..."
              className="min-h-[240px]"
            />
            <Button onClick={runIelts} disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenLine className="h-4 w-4" />}
              Tekshirish
            </Button>
          </Card>

          <Card className="space-y-4 p-5">
            {!ielts ? (
              <p className="text-sm text-ink-500">Natija shu yerda chiqadi.</p>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-600 text-xl font-extrabold text-white">
                    {ielts.band}
                  </span>
                  <div className="text-sm text-ink-600">
                    <p className="font-bold text-ink-900">IELTS band</p>
                    <p>
                      {ielts.words} so'z · {ielts.sentences} gap
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {ielts.criteria.map((c) => (
                    <div key={c.name} className="rounded-xl border border-ink-200 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-ink-900">{c.name}</span>
                        <Badge tone="brand">{c.band}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-ink-500">{c.comment}</p>
                    </div>
                  ))}
                </div>

                {ielts.errors.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-bold text-ink-900">Xatolar</p>
                    <ul className="space-y-1.5 text-sm">
                      {ielts.errors.map((e, i) => (
                        <li key={i} className="rounded-lg bg-rose-50 p-2 text-rose-700">
                          <span className="line-through">{e.text}</span> →{" "}
                          <span className="font-semibold">{e.fix}</span>
                          <span className="ml-1 text-xs text-rose-500">({e.type})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-sm font-bold text-ink-900">Maslahatlar</p>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-ink-600">
                    {ielts.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {tab === "solution" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-3 p-5">
            <Label>Masala yoki misol</Label>
            <Textarea
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="Masalan: (12 + 8) * 3 - 5"
            />
            <Button onClick={runSolution} disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Yechish
            </Button>
          </Card>

          <Card className="space-y-3 p-5">
            {!solution ? (
              <p className="text-sm text-ink-500">Yechim shu yerda chiqadi.</p>
            ) : (
              <>
                <p className="rounded-xl bg-emerald-50 p-3 text-lg font-extrabold text-emerald-700">
                  {solution.answer}
                </p>
                <ol className="space-y-2">
                  {solution.steps.map((s, i) => (
                    <li key={i} className="rounded-xl border border-ink-200 p-3">
                      <p className="text-sm font-semibold text-ink-900">{s.title}</p>
                      <p className="text-sm text-ink-600">{s.body}</p>
                    </li>
                  ))}
                </ol>
                <p className="text-xs text-ink-500">💡 {solution.tip}</p>
              </>
            )}
          </Card>
        </div>
      )}

      {tab === "explain" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-3 p-5">
            <div>
              <Label>Savol</Label>
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Masalan: 2x + 5 = 15, x = ?"
              />
            </div>
            <div>
              <Label>To'g'ri javob</Label>
              <Input value={correct} onChange={(e) => setCorrect(e.target.value)} placeholder="5" />
            </div>
            <div>
              <Label>Siz tanlagan javob</Label>
              <Input value={chosen} onChange={(e) => setChosen(e.target.value)} placeholder="2" />
            </div>
            <Button onClick={runExplain} disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bug className="h-4 w-4" />}
              Tushuntirish
            </Button>
          </Card>

          <Card className="p-5">
            {!explanation ? (
              <p className="text-sm text-ink-500">
                <BookOpenCheck className="mb-2 h-5 w-5" />
                Xatoingiz uchun tushuntirish shu yerda chiqadi.
              </p>
            ) : (
              <p className="whitespace-pre-line text-sm leading-6 text-ink-700">{explanation}</p>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
