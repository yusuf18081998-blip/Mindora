"use client";

import { postJson } from "@/lib/api-client";

import { useState } from "react";
import { Copy, GraduationCap, Loader2, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge, Input, Label, Select } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

interface TeacherResult {
  title: string;
  blocks: { heading: string; items: string[] }[];
}

const MODES = [
  { id: "lesson", label: "Dars konspekti" },
  { id: "test", label: "Test (kalit bilan)" },
  { id: "worksheet", label: "Tarqatma varaq" },
] as const;

const SUBJECTS = [
  "Matematika",
  "Ona tili",
  "Adabiyot",
  "Ingliz tili",
  "Fizika",
  "Kimyo",
  "Biologiya",
  "Tarix",
  "Informatika",
];

const GRADES = ["1-sinf", "2-sinf", "3-sinf", "4-sinf", "5-sinf", "6-sinf", "7-sinf", "8-sinf", "9-sinf", "10-sinf", "11-sinf"];

export default function TeacherPage() {
  const { t, lang } = useI18n();
  const [mode, setMode] = useState<"lesson" | "test" | "worksheet">("lesson");
  const [subject, setSubject] = useState("Matematika");
  const [grade, setGrade] = useState("8-sinf");
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TeacherResult | null>(null);

  async function generate() {
    if (topic.trim().length < 2) {
      setError("Avval mavzuni kiriting.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await postJson("/api/ai/tools", {
        action: "teacher",
        mode,
        subject,
        topic,
        grade,
        lang: lang as Lang,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xatolik yuz berdi");
      setResult(data.result as TeacherResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  }

  /** Natijani oddiy matn qilib nusxalash — Word'ga o'zi qo'yadi */
  function copyAll() {
    if (!result) return;
    const text = [
      result.title,
      ...result.blocks.map((b) => `\n${b.heading}\n${b.items.map((i) => `- ${i}`).join("\n")}`),
    ].join("\n");
    navigator.clipboard.writeText(text);
  }

  return (
    <>
      <PageHeader
        title={t("teacher.title")}
        subtitle={t("teacher.subtitle")}
        icon={<GraduationCap className="h-5 w-5" />}
      />

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Card className="space-y-4 p-5">
          <div>
            <Label>Material turi</Label>
            <div className="mt-2 grid gap-2">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={
                    "rounded-xl border px-3 py-2 text-left text-sm font-semibold transition " +
                    (mode === m.id
                      ? "border-brand-300 bg-brand-50 text-brand-700"
                      : "border-ink-200 text-ink-600 hover:bg-ink-50")
                  }
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="subject">Fan</Label>
            <Select id="subject" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="grade">Sinf</Label>
            <Select id="grade" value={grade} onChange={(e) => setGrade(e.target.value)}>
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="topic">Mavzu</Label>
            <Input
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Masalan: Kasrlarni qo'shish"
            />
          </div>

          {error && <p className="text-sm font-semibold text-rose-600">{error}</p>}

          <Button className="w-full" onClick={generate} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading ? "Tayyorlanmoqda..." : "Material yaratish"}
          </Button>
        </Card>

        <div className="space-y-3">
          {!result && !loading && (
            <Card className="grid place-items-center gap-2 p-10 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <GraduationCap className="h-6 w-6" />
              </span>
              <p className="font-bold text-ink-900">Material shu yerda chiqadi</p>
              <p className="text-sm text-ink-500">
                Fan, sinf va mavzuni tanlab, «Material yaratish» tugmasini bosing.
              </p>
            </Card>
          )}

          {result && (
            <Card className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-ink-900">{result.title}</h2>
                <Button variant="outline" onClick={copyAll}>
                  <Copy className="h-4 w-4" /> Nusxalash
                </Button>
              </div>

              {result.blocks.map((b, i) => (
                <div key={i} className="space-y-1">
                  <Badge>{b.heading}</Badge>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
                    {b.items.map((item, j) => (
                      <li key={j}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
