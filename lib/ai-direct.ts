/**
 * APK ichida ishlaydigan "to'g'ridan-to'g'ri" AI.
 *
 * Telefonda server yo'q, shuning uchun brauzer (WebView) o'zi Google
 * Gemini'ga so'rov yuboradi. Kalit build paytida kodga "singadi",
 * shuning uchun NEXT_PUBLIC_ bilan boshlanadi.
 *
 * Agar kalit bo'lmasa yoki tarmoq ishlamasa -> zaxira (mock) javob.
 */

import type { Ask, ChatMessage } from "@/lib/ai-core/ask";

const KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const MODEL = process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-3.5-flash-lite";

const MODELS = [
  MODEL,
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-flash-lite-latest",
];

/* Google modellari tez-tez band bo'ladi (HTTP 503 = "model band").
   Shuning uchun: har so'rovga vaqt chegarasi, band bo'lsa keyingi modelga
   o'tamiz, hammasi band bo'lsa bora-bora uzoqroq kutib yana aylanamiz. */
const ROUND_WAITS = [800, 2000, 4000]; // har aylanishdan keyingi kutish (ms)
const REQUEST_TIMEOUT = 25000;
const TOTAL_BUDGET = 60000; // jami kutish chegarasi (ms)

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function aiDirectReady(): boolean {
  return KEY.trim().length > 10;
}

async function callGemini(messages: ChatMessage[]): Promise<string | null> {
  if (!aiDirectReady()) return null;

  const system = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n");
  const user = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n");

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
  });

  const models = [...new Set(MODELS)];
  const started = Date.now();

  for (let round = 0; round <= ROUND_WAITS.length; round++) {
    if (round > 0) await sleep(ROUND_WAITS[round - 1]);

    for (const model of models) {
      if (Date.now() - started > TOTAL_BUDGET) return null;

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            KEY,
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            signal: controller.signal,
          },
        );

        if (res.ok) {
          const data = await res.json();
          const text =
            data?.candidates?.[0]?.content?.parts
              ?.map((p: any) => p?.text || "")
              .join("") ?? "";
          if (text) return text;
          continue; // bo'sh javob — keyingi modelni sinaymiz
        }

        console.warn("[ai-direct]", model, res.status);
        // Kalit yoki so'rov buzuq bo'lsa qayta urinish foydasiz.
        if (res.status === 400 || res.status === 403) return null;
        // 503/429 (band) yoki 404 (model yo'q) — keyingi modelga o'tamiz.
      } catch (e) {
        console.warn("[ai-direct] tarmoq:", e);
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return null;
}

/** Ilova ichidagi "ask" — sahifalar shu orqali AI oladi. */
export const directAsk: Ask = async (messages, fallback) => {
  const raw = await callGemini(messages);
  if (!raw) {
    return {
      data: fallback(),
      source: "mock",
      reason: aiDirectReady() ? "ai-error" : "no-key",
    };
  }

  const { parseJson } = await import("@/lib/ai-core/ask");
  const data = parseJson<any>(raw);
  if (!data) {
    return { data: fallback(), source: "mock", reason: "ai-error" };
  }
  return { data, source: "ai", reason: null };
};
