/**
 * Slayd yaratish mantiqi (umumiy).
 * Server ham, ilova ichidagi AI ham shu funksiyani chaqiradi.
 */

import { mockSlideOutline, mockSlides, type OutlineItem } from "@/lib/server/mock-academic";
import type { Lang, Slide, SlideLayout } from "@/lib/types";
import { uid } from "@/lib/utils";
import type { Ask } from "@/lib/ai-core/ask";

const LAYOUTS: SlideLayout[] = ["title", "bullets", "two-col", "quote", "stats", "closing"];

const langName: Record<Lang, string> = {
  uz: "o'zbek tilida",
  ru: "на русском языке",
  en: "in English",
};

export interface SlidesBody {
  mode?: "outline" | "full";
  topic?: string;
  count?: number;
  lang?: Lang;
  audience?: string;
  outline?: OutlineItem[];
}

export async function runSlides(body: SlidesBody, ask: Ask) {
  const topic = (body.topic || "").trim();
  const lang: Lang = body.lang === "ru" || body.lang === "en" ? body.lang : "uz";
  const count = Math.min(25, Math.max(5, Number(body.count) || 10));
  const audience = (body.audience || "talabalar").trim();

  if (topic.length < 2) return { error: "Mavzuni kiriting" };

  /* ------------------------------ 1. REJA ------------------------------ */
  if (body.mode === "outline") {
    const prompt = `Sen professional taqdimot dizaynerisan. Mavzu: "${topic}".
Auditoriya: ${audience}. Javob ${langName[lang]} bo'lsin.
Aynan ${count} ta slayd rejasini tuz (birinchi slayd - muqova, oxirgisi - xulosa).
Faqat JSON qaytar, boshqa matn yo'q:
{"title":"...","subtitle":"...","items":[{"title":"slayd sarlavhasi","layout":"bullets"}]}
layout qiymatlari: title, bullets, two-col, quote, stats, closing.`;

    const { data, source, reason } = await ask(
      [
        { role: "system", content: "Sen faqat JSON qaytaradigan yordamchisan." },
        { role: "user", content: prompt },
      ],
      () => mockSlideOutline(topic, count, lang, audience),
    );

    const items =
      Array.isArray(data.items) && data.items.length >= 3
        ? data.items.map((it: any, i: number) => ({
            title: String(it?.title || `Slayd ${i + 1}`),
            layout: LAYOUTS.includes(it?.layout as SlideLayout)
              ? (it.layout as SlideLayout)
              : i === 0
                ? "title"
                : "bullets",
          }))
        : mockSlideOutline(topic, count, lang, audience).items;

    return {
      source,
      reason,
      title: data.title || topic,
      subtitle: data.subtitle || audience,
      items,
    };
  }

  /* ---------------------- 2. TO'LIQ SLAYDLAR ---------------------- */
  const outline: OutlineItem[] =
    Array.isArray(body.outline) && body.outline.length > 0
      ? body.outline.slice(0, 25)
      : mockSlideOutline(topic, count, lang, audience).items;

  const prompt = `Mavzu: "${topic}". Auditoriya: ${audience}. Javob ${langName[lang]}.
Quyidagi reja asosida har bir slayd uchun mazmun yoz:
${outline.map((o, i) => `${i + 1}. ${o.title}`).join("\n")}
Faqat JSON qaytar:
{"slides":[{"title":"...","bullets":["...","...","..."],"notes":"spiker uchun 2-3 gap","visual":"qanday rasm/joylashuv"}]}
bullets: 3-5 ta qisqa fikr (8-12 so'z).`;

  const { data, source, reason } = await ask(
    [
      { role: "system", content: "Sen faqat JSON qaytaradigan o'qituvchi-yordamchisan." },
      { role: "user", content: prompt },
    ],
    () => ({ slides: mockSlides(topic, outline, lang, audience) }),
  );

  const aiSlides = Array.isArray(data.slides) ? data.slides : [];
  const fallback = mockSlides(topic, outline, lang, audience);

  const slides: Slide[] = outline.map((item, i) => {
    const ai = aiSlides[i];
    const base = fallback[i];
    const bullets =
      Array.isArray(ai?.bullets) && ai.bullets.length > 0
        ? ai.bullets.slice(0, 6).map((b: unknown) => String(b))
        : base.bullets;
    return {
      id: uid("slide"),
      title: String(ai?.title || item.title),
      bullets,
      layout: item.layout,
      notes: String(ai?.notes || base.notes),
      visual: String(ai?.visual || base.visual),
    };
  });

  return { source, reason, slides };
}
