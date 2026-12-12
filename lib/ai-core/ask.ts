/**
 * AI so'rash uchun umumiy turlar.
 *
 * "Ask" — bu funksiya: xabarlar ro'yxatini oladi va JSON javob qaytaradi.
 * Ikki xil "ask" bor:
 *   1) lib/server/ai.ts dagi aiOrMock  -> serverda (veb sayt)
 *   2) lib/ai-direct.ts dagi aiDirect  -> ilova ichida (APK), to'g'ridan-to'g'ri
 *
 * Shu tufayli bitta mantiq ham saytda, ham telefonda ishlaydi.
 */

export interface ChatMessage {
  role: "system" | "user";
  content: string;
}

export interface AskResult<T = any> {
  data: T;
  source: "ai" | "mock";
  reason: string | null;
}

/** Xabarlar + zaxira (fallback) dan javob oladigan funksiya. */
export type Ask = <T = any>(
  messages: ChatMessage[],
  fallback: () => T,
) => Promise<AskResult<T>>;

/** Javobni JSON ga aylantirish (AI ba'zan ```json bilan o'raydi). */
export function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}
