/**
 * "Ustaxona" (tools) mantiqi — IELTS, masala yechish, xato izohi, o'qituvchi materiali.
 * Umumiy: server ham, ilova ichidagi AI ham ishlatadi.
 */

import {
  mockExplain,
  mockIelts,
  mockSolution,
  mockTeacher,
  type IeltsResult,
  type TeacherResult,
} from "@/lib/server/mock-tools";
import type { Lang } from "@/lib/types";
import type { Ask } from "@/lib/ai-core/ask";

const langName: Record<Lang, string> = {
  uz: "o'zbek tilida",
  ru: "на русском языке",
  en: "in English",
};

export interface ToolsBody {
  action?: string;
  lang?: Lang;
  essay?: string;
  problem?: string;
  image?: string;
  question?: string;
  correct?: string;
  chosen?: string;
  mode?: "lesson" | "test" | "worksheet";
  subject?: string;
  topic?: string;
  grade?: string;
}

export async function runTools(body: ToolsBody, ask: Ask) {
  const lang: Lang = body.lang === "ru" || body.lang === "en" ? body.lang : "uz";

  /* ------------------------- 1. IELTS TEKSHIRUVCHI ------------------------- */
  if (body.action === "ielts") {
    const essay = (body.essay || "").trim();
    if (essay.split(/\s+/).filter(Boolean).length < 20) {
      return { error: "Kamida 20 so'zdan iborat insho yozing" };
    }

    const prompt = `Sen IELTS Writing examiner san. Inshoni baholab, faqat JSON qaytar (${langName[lang]}):
{"band":6.5,"words":250,"sentences":18,"criteria":[{"name":"Task Response","band":6,"comment":"..."}],
"errors":[{"text":"xato joyi","fix":"to'g'ri shakl","type":"Grammar"}],"tips":["...","..."]}
band 0-9 oraliqda, kasr 0.5 bo'lishi mumkin. criteria 4 ta: Task Response, Coherence, Lexical Resource, Grammar.

Insho:
"""${essay.slice(0, 6000)}"""`;

    const { data, source } = await ask<IeltsResult>(
      [
        { role: "system", content: "Sen faqat JSON qaytaradigan IELTS tekshiruvchisan." },
        { role: "user", content: prompt },
      ],
      () => mockIelts(essay, lang),
    );

    const fallback = mockIelts(essay, lang);
    const result: IeltsResult = {
      band:
        Number(data.band) >= 0 && Number(data.band) <= 9 ? Number(data.band) : fallback.band,
      words: Number(data.words) || fallback.words,
      sentences: Number(data.sentences) || fallback.sentences,
      criteria:
        Array.isArray(data.criteria) && data.criteria.length > 0
          ? data.criteria.slice(0, 4).map((c) => ({
              name: String(c?.name || "Criteria"),
              band: Number(c?.band) || 6,
              comment: String(c?.comment || ""),
            }))
          : fallback.criteria,
      errors: Array.isArray(data.errors)
        ? data.errors.slice(0, 8).map((e) => ({
            text: String(e?.text || ""),
            fix: String(e?.fix || ""),
            type: String(e?.type || ""),
          }))
        : fallback.errors,
      tips:
        Array.isArray(data.tips) && data.tips.length > 0
          ? data.tips.slice(0, 6).map((t) => String(t))
          : fallback.tips,
    };

    return { source, result };
  }

  /* --------------------------- 2. MASALA YECHUVCHI --------------------------- */
  if (body.action === "solution") {
    const problem = (body.problem || "").trim();
    if (problem.length < 5 && !body.image) {
      return { error: "Masala matnini yozing yoki rasm yuklang" };
    }

    const prompt = `Quyidagi masalani bosqichma-bosqich yech (${langName[lang]}).
${body.image ? "Rasm ilova qilingan (rasmdagi masalani o'qib yech)." : ""}
Masala: """${problem}"""
Faqat JSON qaytar:
{"steps":[{"title":"1-qadam. ...","body":"..."}],"answer":"yakuniy javob","tip":"qisqa maslahat"}`;

    const { data, source } = await ask(
      [
        { role: "system", content: "Sen faqat JSON qaytaradigan matematika o'qituvchisisan." },
        { role: "user", content: prompt },
      ],
      () => mockSolution(problem || "Rasm", lang),
    );

    const fallback = mockSolution(problem || "Rasm", lang);
    const steps =
      Array.isArray(data.steps) && data.steps.length > 0
        ? data.steps.map((s: any) => ({ title: String(s?.title || ""), body: String(s?.body || "") }))
        : fallback.steps;

    return {
      source,
      result: {
        steps,
        answer: String(data.answer || fallback.answer),
        tip: String(data.tip || fallback.tip),
      },
    };
  }

  /* ------------------------- 3. XATONI TUSHUNTIRISH ------------------------- */
  if (body.action === "explain") {
    const question = (body.question || "").trim();
    const correct = (body.correct || "").trim();
    const chosen = (body.chosen || "").trim();
    if (!question || !correct) return { error: "Savol va to'g'ri javob kerak" };

    const prompt = `Test savoli: «${question}». To'g'ri javob: «${correct}». O'quvchi tanladi: «${chosen || "javob bermadi"}».
${langName[lang]} da qisqa tushuntir: nega xato, to'g'ri yechim yo'li qanday. 4-6 gap, oddiy til.
Faqat JSON qaytar: {"explanation":"..."}`;

    const { data, source } = await ask(
      [
        { role: "system", content: "Sen sabrli repetitorsan, faqat JSON qaytarasan." },
        { role: "user", content: prompt },
      ],
      () => ({ explanation: mockExplain(question, correct, chosen, lang) }),
    );

    return {
      source,
      explanation: String(data.explanation || mockExplain(question, correct, chosen, lang)),
    };
  }

  /* ------------------------- 4. O'QITUVCHI MATERIALLARI ------------------------- */
  if (body.action === "teacher") {
    const mode = body.mode === "test" || body.mode === "worksheet" ? body.mode : "lesson";
    const subject = (body.subject || "Matematika").trim();
    const topic = (body.topic || "").trim();
    const grade = (body.grade || "8-sinf").trim();
    if (topic.length < 2) return { error: "Mavzuni kiriting" };

    const prompt = `Sen tajribali o'qituvchisan. ${subject} fanidan «${topic}» mavzusida ${grade} uchun ${
      mode === "lesson"
        ? "dars konspekti"
        : mode === "test"
          ? "test (javoblar kaliti bilan)"
          : "tarqatma varaq"
    } tuz. Javob ${langName[lang]}.
Faqat JSON qaytar: {"title":"...","blocks":[{"heading":"...","items":["...","..."]}]}`;

    const { data, source } = await ask<TeacherResult>(
      [
        { role: "system", content: "Sen faqat JSON qaytaradigan metodist-o'qituvchisan." },
        { role: "user", content: prompt },
      ],
      () => mockTeacher(mode, subject, topic, lang, grade),
    );

    const fallback = mockTeacher(mode, subject, topic, lang, grade);
    const blocks =
      Array.isArray(data.blocks) && data.blocks.length > 0
        ? data.blocks.map((b: any) => ({
            heading: String(b?.heading || ""),
            items: Array.isArray(b?.items) ? b.items.map((i: unknown) => String(i)) : [],
          }))
        : fallback.blocks;

    return {
      source,
      result: { title: String(data.title || fallback.title), blocks },
    };
  }

  return { error: "Noma'lum amal" };
}
