/**
 * Kuchli parol qoidalari.
 *
 * Qoidalar bitta joyda turadi, shuning uchun forma (ko'rsatkich) va
 * ro'yxatdan o'tish tekshiruvi (auth.tsx) bir xil mezonni ishlatadi.
 */

export interface PassRule {
  id: string;
  label: string;
  test: (p: string) => boolean;
}

/** Eng ko'p uchraydigan yomon parollar — ularni darhol rad etamiz. */
const COMMON = [
  "12345678",
  "123456789",
  "password",
  "parol123",
  "qwerty123",
  "admin123",
  "iloveyou",
  "abc12345",
];

export const PASSWORD_RULES: PassRule[] = [
  { id: "len", label: "Kamida 8 belgi", test: (p) => p.length >= 8 },
  { id: "upper", label: "Bitta katta harf (A–Z)", test: (p) => /[A-Z]/.test(p) },
  { id: "lower", label: "Bitta kichik harf (a–z)", test: (p) => /[a-z]/.test(p) },
  { id: "digit", label: "Bitta raqam (0–9)", test: (p) => /\d/.test(p) },
  {
    id: "special",
    label: "Bitta belgi (!@#$%...)",
    test: (p) => /[^A-Za-z0-9]/.test(p),
  },
  {
    id: "common",
    label: "Oson taxmin qilinadigan parol emas",
    test: (p) => !COMMON.includes(p.toLowerCase().trim()),
  },
];

export interface PasswordCheck {
  /** 0 dan 5 gacha kuch darajasi */
  score: number;
  /** "Juda kuchsiz" ... "Juda kuchli" */
  label: string;
  /** Hamma qoida bajarildimi */
  ok: boolean;
  /** Bajarilmagan qoidalar (foydalanuvchiga ko'rsatamiz) */
  failed: PassRule[];
}

export function checkPassword(p: string): PasswordCheck {
  const failed = PASSWORD_RULES.filter((r) => !r.test(p));
  const passed = PASSWORD_RULES.length - failed.length;
  const ok = failed.length === 0;

  // Birinchi 5 qoida (uzunlik, harflar, raqam, belgi) kuch darajasini beradi
  const score = Math.min(5, passed);
  const labels = ["Juda kuchsiz", "Kuchsiz", "O'rtacha", "Yaxshi", "Kuchli", "Juda kuchli"];

  return { score, label: labels[score], ok, failed };
}

/** Ro'yxatdan o'tishda qaytariladigan xato matni (yoki null). */
export function passwordError(p: string): string | null {
  const c = checkPassword(p);
  if (c.ok) return null;
  return "Parol kuchli emas. Yetishmayapti: " + c.failed.map((r) => r.label.toLowerCase()).join(", ") + ".";
}
