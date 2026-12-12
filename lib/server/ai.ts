/**
 * AI provayder qatlami (faqat serverda ishlaydi).
 * .env.local da AI_PROVIDER=openai | gemini | mock bo'ladi.
 * Kalit bo'lmasa yoki xatolik bo'lsa — mock (namunali) javob qaytadi.
 */

export type Provider = "openai" | "gemini" | "mock";

export function activeProvider(): Provider {
  const p = (process.env.AI_PROVIDER || "mock").toLowerCase();
  if (p === "openai" && process.env.OPENAI_API_KEY) return "openai";
  if (p === "gemini" && process.env.GEMINI_API_KEY) return "gemini";
  return "mock";
}

/** Oxirgi AI xatosining matni (server loglari va sahifa uchun). */
let lastError: string | null = null;

export function lastAiError(): string | null {
  return lastError;
}

export interface ChatMessage {
  role: "system" | "user";
  content: string;
}

/** AI dan matn so'rash. Xatolik bo'lsa null qaytaradi (chaqiruvchi mock ishlatadi). */
export async function askAi(messages: ChatMessage[]): Promise<string | null> {
  const provider = activeProvider();
  lastError = null;
  if (provider === "mock") return null;

  try {
    if (provider === "openai") {
      const base = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
      const res = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0.7,
          response_format: { type: "json_object" },
          messages,
        }),
      });
      if (!res.ok) {
        lastError = `OpenAI HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`;
        console.warn("[ai]", lastError);
        return null;
      }
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      return data.choices?.[0]?.message?.content ?? null;
    }

    const model = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
    const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
    const user = messages.filter((m) => m.role === "user").map((m) => m.content).join("\n");
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
    });

    /* Ba'zi modellar band bo'ladi (503) — navbat bilan, uzoqroq kutib qayta sinaymiz. */
    const models = [
      ...new Set([
        model,
        "gemini-3.5-flash-lite",
        "gemini-3.5-flash",
        "gemini-3.6-flash",
        "gemini-flash-lite-latest",
      ]),
    ];
    const roundWaits = [800, 2000, 4000];
    const started = Date.now();
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    for (let round = 0; round <= roundWaits.length; round++) {
      if (round > 0) await sleep(roundWaits[round - 1]);

      for (const m of models) {
        if (Date.now() - started > 60000) return null;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 25000);
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(
              process.env.GEMINI_API_KEY || "",
            )}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body,
              signal: controller.signal,
            },
          );
          if (res.ok) {
            const data = (await res.json()) as {
              candidates?: { content?: { parts?: { text?: string }[] } }[];
            };
            const text =
              data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ?? "";
            if (text) return text;
            continue; /* bo'sh javob — keyingi modelni sinaymiz */
          }
          const detail = (await res.text()).slice(0, 200);
          lastError = `Gemini (${m}) HTTP ${res.status}: ${detail}`;
          console.warn("[ai]", lastError);
          /* Kalit/so'rov buzuq bo'lsa qayta urinish foydasiz. */
          if (res.status === 400 || res.status === 403) return null;
        } catch (e) {
          lastError = `Tarmoq xatosi: ${e instanceof Error ? e.message : String(e)}`;
          console.warn("[ai]", lastError);
        } finally {
          clearTimeout(timer);
        }
      }
    }
    return null;
  } catch (e) {
    lastError = `Tarmoq xatosi: ${e instanceof Error ? e.message : String(e)}`;
    console.warn("[ai]", lastError);
    return null;
  }
}

/** Javobni JSON ga aylantirish (AI ba'zan ```json bilan o'raydi) */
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

/** Nega mock javob qaytdi: kalit yo'q ("no-key") yoki AI xato berdi ("ai-error"). */
export type AiReason = "no-key" | "ai-error" | null;

/** AI + mock birgalikda: AI ishlamasa fallback ishlaydi */
export async function aiOrMock<T>(
  messages: ChatMessage[],
  fallback: () => T,
): Promise<{ data: T; source: "ai" | "mock"; reason: AiReason }> {
  const provider = activeProvider();
  const raw = await askAi(messages);
  const parsed = parseJson<T>(raw);
  if (parsed) return { data: parsed, source: "ai", reason: null };
  return {
    data: fallback(),
    source: "mock",
    reason: provider === "mock" ? "no-key" : "ai-error",
  };
}
