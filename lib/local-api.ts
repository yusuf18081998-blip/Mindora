/**
 * Ilova ichidagi "server" (APK uchun).
 *
 * Telefonda /api/... manzillari yo'q. Shuning uchun:
 *   1) mantiqni lib/ai-core/... dan olamiz (server bilan bir xil),
 *   2) AI ni lib/ai-direct.ts orqali to'g'ridan-to'g'ri Gemini'dan so'raymiz.
 * Tarmoq ishlamasa -- zaxira (mock) javob qaytadi.
 */

import { directAsk } from "@/lib/ai-direct";
import { runDocument, type DocumentBody } from "@/lib/ai-core/document";
import { runSlides, type SlidesBody } from "@/lib/ai-core/slides";
import { runTools, type ToolsBody } from "@/lib/ai-core/tools";

type Body = Record<string, unknown>;

export async function localApi(path: string, body: Body): Promise<any> {
  /* ---------------- SLAYD ---------------- */
  if (path.startsWith("/api/ai/slides")) {
    return runSlides(body as SlidesBody, directAsk);
  }

  /* ---------------- HUJJAT ---------------- */
  if (path.startsWith("/api/ai/document")) {
    return runDocument(body as DocumentBody, directAsk);
  }

  /* ---------------- USTAXONA (tools) ---------------- */
  if (path.startsWith("/api/ai/tools")) {
    return runTools(body as ToolsBody, directAsk);
  }

  return { error: "Bu xizmat ilova ichida mavjud emas" };
}
