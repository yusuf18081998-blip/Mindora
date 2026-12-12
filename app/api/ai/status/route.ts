import { NextResponse } from "next/server";
import { activeProvider } from "@/lib/server/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ilova qaysi rejimda ishlayotganini aytadi.
 * real = true  -> haqiqiy AI (kalit topildi)
 * real = false -> demo (mock) javoblar
 */
export async function GET() {
  const provider = activeProvider();
  return NextResponse.json({
    provider,
    real: provider !== "mock",
  });
}
