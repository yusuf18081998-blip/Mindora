/**
 * postJson — sahifalar uchun bitta "eshik".
 *
 * 1) Avval haqiqiy serverga (/api/...) so'rov yuboradi (veb saytda shunday).
 * 2) Server yo'q bo'lsa (telefondagi APK) — lib/local-api.ts dan javob oladi.
 *
 * Shu tufayli bir xil kod ham saytda, ham ilova ichida ishlaydi.
 */

import { localApi } from "@/lib/local-api";

/** fetch() ning kichik nusxasi: sahifalarda faqat ok va json() kerak. */
export interface MiniResponse {
  ok: boolean;
  json: () => Promise<any>;
}

export async function postJson(path: string, body: unknown): Promise<MiniResponse> {
  try {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const text = await res.text();
    let data: any = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = null; // HTML keldi => bu manzil yo'q (ilova ichida)
    }

    // 400/429 — serverning haqiqiy javobi, uni o'zgartirmaymiz
    if (data && typeof data === "object" && (res.ok || res.status < 500)) {
      return { ok: res.ok, json: async () => data };
    }
  } catch {
    /* internet yo'q yoki ilova ichida — pastdagi oflayn javob ishlatiladi */
  }

  const data = await localApi(path, body as Record<string, unknown>);
  return { ok: !data?.error, json: async () => data };
}
