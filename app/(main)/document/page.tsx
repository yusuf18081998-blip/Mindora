"use client";

import { postJson } from "@/lib/api-client";

import { useState } from "react";
import { FileDown, FileText, Loader2, Save, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import { useLibrary } from "@/lib/use-library";
import { exportDocDocx } from "@/lib/export/docx";
import { uid } from "@/lib/utils";
import type { DocKind, DocSection, Lang, StudyDoc } from "@/lib/types";

const DOC_TYPES: { id: DocKind; uz: string; ru: string; en: string }[] = [
  { id: "referat", uz: "Referat", ru: "Реферат", en: "Essay" },
  { id: "mustaqil", uz: "Mustaqil ish", ru: "Самостоятельная работа", en: "Independent work" },
  { id: "kurs", uz: "Kurs ishi", ru: "Курсовая работа", en: "Course work" },
  { id: "tezis", uz: "Tezis", ru: "Тезис", en: "Thesis" },
];

export default function DocumentPage() {
  const { t, lang } = useI18n();
  const { save } = useLibrary();

  const [topic, setTopic] = useState("");
  const [docType, setDocType] = useState<DocKind>("referat");
  const [author, setAuthor] = useState("");
  const [place, setPlace] = useState("");
  const [outline, setOutline] = useState<string[]>([]);
  const [sections, setSections] = useState<DocSection[]>([]);
  const [references, setReferences] = useState<string[]>([]);
  const [busy, setBusy] = useState<"outline" | "full" | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [mock, setMock] = useState<"ai-error" | "no-key" | null>(null);

  const typeName = (id: DocKind) => {
    const item = DOC_TYPES.find((d) => d.id === id);
    return item ? item[lang] : id;
  };

  async function call(mode: "outline" | "full") {
    if (!topic.trim()) {
      setError(t("common.topicRequired"));
      return;
    }
    setError("");
    setBusy(mode);
    try {
      const res = await postJson("/api/ai/document", { mode, topic, docType, lang, outline });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Xatolik");
      setMock(data.source === "mock" ? (data.reason === "ai-error" ? "ai-error" : "no-key") : null);
      if (mode === "outline") {
        setOutline(data.outline || []);
        setSections([]);
      } else {
        setSections(data.sections || []);
        setReferences(data.references || []);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik");
    } finally {
      setBusy(null);
    }
  }

  function buildDoc(): StudyDoc {
    return {
      id: uid("doc"),
      kind: "document",
      docType,
      topic,
      language: lang as Lang,
      author: author || "Muallif",
      place: place || "Toshkent",
      year: String(new Date().getFullYear()),
      sections,
      references,
      createdAt: new Date().toISOString(),
    };
  }

  function onSave() {
    const doc = buildDoc();
    save({
      id: doc.id,
      type: "document",
      title: topic,
      createdAt: doc.createdAt,
      item: doc,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("docs.title")}
        subtitle={t("docs.subtitle")}
        icon={<FileText className="h-5 w-5" />}
      />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card className="space-y-4 p-5">
          <div>
            <Label>{t("common.topic")}</Label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t("docs.topicPlaceholder")}
            />
          </div>

          <div>
            <Label>{t("docs.type")}</Label>
            <Select value={docType} onChange={(e) => setDocType(e.target.value as DocKind)}>
              {DOC_TYPES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d[lang]}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("docs.author")}</Label>
              <Input value={author} onChange={(e) => setAuthor(e.target.value)} />
            </div>
            <div>
              <Label>{t("docs.place")}</Label>
              <Input value={place} onChange={(e) => setPlace(e.target.value)} />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {mock && (
            <p className="text-xs text-amber-600">
              {t(mock === "ai-error" ? "ai.mock.error" : "ai.mock.noKey")}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <Button onClick={() => call("outline")} disabled={busy !== null} variant="outline">
              {busy === "outline" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {t("docs.makeOutline")}
            </Button>
            <Button onClick={() => call("full")} disabled={busy !== null}>
              {busy === "full" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              {t("docs.makeDoc")}
            </Button>
          </div>

          {sections.length > 0 && (
            <div className="space-y-2 border-t border-ink-100 pt-4">
              <Button variant="outline" className="w-full" onClick={onSave}>
                <Save className="h-4 w-4" />
                {saved ? t("common.saved") : t("common.save")}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => exportDocDocx(buildDoc())}
              >
                <FileDown className="h-4 w-4" />
                {t("docs.exportDocx")}
              </Button>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          {outline.length > 0 && (
            <Card className="p-5">
              <h3 className="mb-3 text-sm font-semibold text-ink-700">{t("docs.outline")}</h3>
              <ol className="space-y-1.5 text-sm text-ink-600">
                {outline.map((h, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-ink-400">{i + 1}.</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          {sections.length > 0 ? (
            <Card className="p-6">
              <div className="mb-6 text-center">
                <p className="text-xs uppercase tracking-wide text-ink-400">
                  {typeName(docType)}
                </p>
                <h2 className="mt-2 text-xl font-bold text-ink-900">{topic}</h2>
                <p className="mt-2 text-sm text-ink-500">
                  {author || "Muallif"} · {place || "Toshkent"} · {new Date().getFullYear()}
                </p>
              </div>
              <div className="space-y-5">
                {sections.map((s, i) => (
                  <section key={i}>
                    <h3 className="mb-2 text-base font-semibold text-ink-900">{s.heading}</h3>
                    {s.paragraphs.map((p, j) => (
                      <p key={j} className="mb-2 text-sm leading-relaxed text-ink-700">
                        {p}
                      </p>
                    ))}
                  </section>
                ))}
              </div>
              {references.length > 0 && (
                <div className="mt-6 border-t border-ink-100 pt-4">
                  <h3 className="mb-2 text-sm font-semibold text-ink-900">
                    {t("docs.references")}
                  </h3>
                  <ol className="space-y-1 text-xs text-ink-600">
                    {references.map((r, i) => (
                      <li key={i}>{i + 1}. {r}</li>
                    ))}
                  </ol>
                </div>
              )}
            </Card>
          ) : (
            <Card className="flex min-h-[280px] flex-col items-center justify-center gap-2 p-8 text-center">
              <FileText className="h-10 w-10 text-ink-300" />
              <p className="text-sm text-ink-500">{t("docs.empty")}</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
