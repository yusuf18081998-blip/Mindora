/**
 * Hujjat (referat, kurs ishi, esse...) yaratish mantiqi — umumiy.
 */

import { mockDocOutline, mockDocument } from "@/lib/server/mock-academic";
import type { DocKind, DocSection, Lang } from "@/lib/types";
import { uid } from "@/lib/utils";
import type { Ask } from "@/lib/ai-core/ask";

const langName: Record<Lang, string> = {
  uz: "o'zbek tilida",
  ru: "на русском языке",
  en: "in English",
};

const kindLabel: Record<DocKind, string> = {
  referat: "referat",
  mustaqil: "mustaqil ish",
  kurs: "kurs ishi",
  esse: "esse",
  tezis: "tezis",
};

export interface DocumentBody {
  mode?: "outline" | "full";
  topic?: string;
  docType?: DocKind;
  lang?: Lang;
  outline?: string[];
}

export async function runDocument(body: DocumentBody, ask: Ask) {
  const topic = (body.topic || "").trim();
  const lang: Lang = body.lang === "ru" || body.lang === "en" ? body.lang : "uz";
  const docType: DocKind =
    body.docType && body.docType in kindLabel ? body.docType : "referat";

  if (topic.length < 2) return { error: "Mavzuni kiriting" };

  /* ------------------------------ REJA ------------------------------ */
  if (body.mode === "outline") {
    const prompt = `Sen ilmiy rahbar-yordamchisan. "${topic}" mavzusida ${kindLabel[docType]} yoziladi.
Javob ${langName[lang]}. Reja ${docType === "esse" || docType === "tezis" ? "4" : "8-10"} bo'limdan iborat bo'lsin:
kirish, boblar (1.1, 1.2 ko'rinishida), xulosa va "adabiyotlar" bo'limi.
Faqat JSON qaytar: {"outline":["Kirish","I bob. ...","1.1. ...","Xulosa","Foydalanilgan adabiyotlar ro'yxati"]}`;

    const { data, source } = await ask(
      [
        { role: "system", content: "Sen faqat JSON qaytaradigan yordamchisan." },
        { role: "user", content: prompt },
      ],
      () => ({ outline: mockDocOutline(topic, docType, lang) }),
    );

    const outline =
      Array.isArray(data.outline) && data.outline.length >= 3
        ? data.outline.map((h: unknown) => String(h)).slice(0, 14)
        : mockDocOutline(topic, docType, lang);

    return { source, outline };
  }

  /* ---------------------------- TO'LIQ MATN ---------------------------- */
  const outline =
    Array.isArray(body.outline) && body.outline.length > 0
      ? body.outline.map((h) => String(h)).slice(0, 14)
      : mockDocOutline(topic, docType, lang);

  const prompt = `"${topic}" mavzusida ${kindLabel[docType]} yoz. Javob ${langName[lang]}.
Reja:
${outline.map((h, i) => `${i + 1}. ${h}`).join("\n")}
Har bir bo'lim uchun 2-3 abzats (har biri 3-5 gap) yoz. "adabiyotlar" bo'limini alohida ro'yxat qilib ber.
Faqat JSON qaytar:
{"sections":[{"heading":"...","paragraphs":["...","..."]}],"references":["1. ...","2. ..."]}`;

  const { data, source } = await ask(
    [
      { role: "system", content: "Sen akademik matn yozadigan yordamchisan, faqat JSON qaytarasan." },
      { role: "user", content: prompt },
    ],
    () => mockDocument(topic, outline, docType, lang),
  );

  const fallback = mockDocument(topic, outline, docType, lang);
  const aiSections = Array.isArray(data.sections) ? data.sections : [];

  const sections: DocSection[] = (aiSections.length > 0 ? aiSections : fallback.sections).map(
    (s: any, i: number) => ({
      id: uid("sec"),
      heading: String(s?.heading || outline[i] || `Bo'lim ${i + 1}`),
      paragraphs:
        Array.isArray(s?.paragraphs) && s.paragraphs.length > 0
          ? s.paragraphs.map((p: unknown) => String(p))
          : [String(s?.paragraphs || "Matn yaratilmadi.")],
    }),
  );

  const references =
    Array.isArray(data.references) && data.references.length > 0
      ? data.references.map((r: unknown) => String(r))
      : fallback.references;

  return { source, sections, references };
}
