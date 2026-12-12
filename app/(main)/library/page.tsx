"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, FileText, Library, Presentation, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import { useLibrary } from "@/lib/use-library";
import { exportDeckPptx } from "@/lib/export/pptx";
import { exportDocDocx } from "@/lib/export/docx";
import type { Deck, LibraryEntry, StudyDoc } from "@/lib/types";

function dateLabel(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("uz-UZ", { day: "2-digit", month: "short", year: "numeric" });
}

export default function LibraryPage() {
  const { t } = useI18n();
  const { items, ready, remove } = useLibrary();
  const [busy, setBusy] = useState("");

  /** Har bir elementni faylga aylantirib yuklab olish */
  async function download(entry: LibraryEntry) {
    setBusy(entry.id);
    try {
      if (entry.type === "slides") {
        await exportDeckPptx(entry.item as Deck);
      } else {
        await exportDocDocx(entry.item as StudyDoc);
      }
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <PageHeader
        title={t("library.title")}
        subtitle={t("library.subtitle")}
        icon={<Library className="h-5 w-5" />}
        actions={
          <Link href="/slides">
            <Button variant="outline">
              <Presentation className="h-4 w-4" /> Yangi slayd
            </Button>
          </Link>
        }
      />

      {!ready ? (
        <p className="text-sm text-ink-500">Yuklanmoqda...</p>
      ) : items.length === 0 ? (
        <Card className="grid place-items-center gap-3 p-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <Library className="h-6 w-6" />
          </span>
          <div>
            <p className="font-bold text-ink-900">Hozircha bo'sh</p>
            <p className="text-sm text-ink-500">
              Slayd yoki referat yarating — ular avtomatik shu yerga saqlanadi.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/slides">
              <Button>Slayd yaratish</Button>
            </Link>
            <Link href="/document">
              <Button variant="outline">Hujjat yaratish</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((entry) => (
            <Card key={entry.id} className="flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  {entry.type === "slides" ? (
                    <Presentation className="h-5 w-5" />
                  ) : (
                    <FileText className="h-5 w-5" />
                  )}
                </span>
                <Badge tone={entry.type === "slides" ? "brand" : "green"}>
                  {entry.type === "slides" ? "Slayd" : "Hujjat"}
                </Badge>
              </div>

              <div>
                <h2 className="text-base font-bold text-ink-900">{entry.title}</h2>
                <p className="text-xs text-ink-500">{dateLabel(entry.createdAt)}</p>
              </div>

              {entry.type === "slides" && (
                <p className="text-sm text-ink-500">
                  {(entry.item as Deck).slides.length} slayd ·{" "}
                  {(entry.item as Deck).audience}
                </p>
              )}
              {entry.type === "document" && (
                <p className="text-sm text-ink-500">
                  {(entry.item as StudyDoc).sections.length} bo'lim ·{" "}
                  {(entry.item as StudyDoc).docType}
                </p>
              )}

              <div className="mt-auto flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => download(entry)}
                  disabled={busy === entry.id}
                >
                  <Download className="h-4 w-4" />
                  {busy === entry.id ? "Tayyorlanmoqda..." : "Yuklab olish"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => remove(entry.id)}
                  aria-label="O'chirish"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
