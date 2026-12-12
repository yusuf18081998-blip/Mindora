/**
 * Emailga kod yuborish.
 *
 * EmailJS — brauzerdan turib email yuborishga ruxsat beradigan bepul xizmat,
 * shuning uchun server shart emas va kod ilova ichida ham ishlaydi.
 *
 * Sozlash: https://dashboard.emailjs.com da akkaunt ochib, Service, Template
 * va Public Key olinadi. Ularni pastdagi "Sozlamalar" oynasiga yozish mumkin
 * (localStorage ga saqlanadi) yoki .env.local ga:
 *   NEXT_PUBLIC_EMAILJS_SERVICE_ID=...
 *   NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=...
 *   NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=...
 */

export interface EmailConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

const KEY = "mendora.emailjs";

export function getEmailConfig(): EmailConfig | null {
  if (typeof window === "undefined") return null;

  // 1) Foydalanuvchi sozlamalari
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const c = JSON.parse(raw) as EmailConfig;
      if (c.serviceId && c.templateId && c.publicKey) return c;
    }
  } catch {
    /* buzilgan yozuv — e'tibor bermaymiz */
  }

  // 2) Build vaqtidagi .env qiymatlari
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "";
  const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "";
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "";
  if (serviceId && templateId && publicKey) return { serviceId, templateId, publicKey };

  return null;
}

export function saveEmailConfig(c: EmailConfig | null) {
  if (typeof window === "undefined") return;
  if (!c) window.localStorage.removeItem(KEY);
  else window.localStorage.setItem(KEY, JSON.stringify(c));
}

/** 6 xonali tasodifiy kod: 100000 ... 999999 */
export function makeCode(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return String(n);
}

export interface SendResult {
  sent: boolean; // email haqiqatan ketdimi
  reason?: string; // nima uchun ketmadi
}

export async function sendCodeEmail(to: string, code: string): Promise<SendResult> {
  const cfg = getEmailConfig();
  if (!cfg) return { sent: false, reason: "not-configured" };

  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: cfg.serviceId,
        template_id: cfg.templateId,
        user_id: cfg.publicKey,
        template_params: {
          to_email: to,
          email: to,
          code,
          passcode: code,
          otp: code,
          verification_code: code,
          app_name: "Mendora",
          message: `Mendora tasdiqlash kodi: ${code}`,
          from_name: "Mendora",
          reply_to: to,
        },
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      return { sent: false, reason: text.slice(0, 120) || `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: "offline" };
  }
}
