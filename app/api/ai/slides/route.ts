import { NextResponse } from "next/server";
import { aiOrMock } from "@/lib/server/ai";
import { runSlides } from "@/lib/ai-core/slides";
import type { Ask } from "@/lib/ai-core/ask";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Server tomonidagi "ask" — haqiqiy Gemini/OpenAI yoki zaxira (mock). */
const serverAsk: Ask = (messages, fallback) => aiOrMock(messages, fallback);

export async function POST(request: Request) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON noto'g'ri" }, { status: 400 });
  }

  const out = await runSlides(body ?? {}, serverAsk);
  return NextResponse.json(out, { status: "error" in out ? 400 : 200 });
}
