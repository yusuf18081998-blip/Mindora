"use client";

/**
 * Ro'yxatdan o'tish va kirish (auth) holati.
 *
 * Ma'lumotlar shu qurilmaning o'zida (localStorage) saqlanadi — server kerak
 * emas, shuning uchun ilova internetsiz ham ishlaydi.
 * Diqqat: bu o'quv loyihasi uchun sodda yechim; haqiqiy saytda parol serverda
 * shifrlab saqlanadi.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { makeCode, sendCodeEmail } from "@/lib/email";
import { passwordError } from "@/lib/password";

export interface AuthUser {
  email: string;
  verified: boolean;
  code?: string;
  codeUntil?: number;
  parolHash: string;
  createdAt: string;
}

export interface Session {
  email: string | null; // null => mehmon
  guest: boolean;
}

interface AuthValue {
  ready: boolean;
  user: AuthUser | null;
  session: Session | null;
  pendingEmail: string;
  lastSend: { sent: boolean; reason?: string } | null;
  signUp: (email: string, parol: string) => Promise<string | null>;
  confirmCode: (code: string) => Promise<string | null>;
  resend: () => Promise<void>;
  signIn: (email: string, parol: string) => Promise<string | null>;
  signOut: () => void;
  continueAsGuest: () => void;
}

const USERS_KEY = "mendora.users";
const SESSION_KEY = "mendora.session";

/** Parolni to'g'ridan-to'g'ri yozmaslik uchun sodda "hash" (o'quv maqsadida). */
function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  }
  return "h" + Math.abs(h).toString(36);
}

function readUsers(): AuthUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as AuthUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: AuthUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [pendingEmail, setPendingEmail] = useState("");
  const [lastSend, setLastSend] = useState<{ sent: boolean; reason?: string } | null>(null);

  useEffect(() => {
    setSession(readSession());
    setReady(true);
  }, []);

  const user = useMemo(() => {
    if (!session?.email) return null;
    return readUsers().find((u) => u.email === session.email) || null;
  }, [session, ready, pendingEmail, lastSend]);

  /** Hisobni tasdiqlangan deb belgilaymiz va foydalanuvchini ichkariga kiritamiz. */
  const activate = useCallback((mail: string) => {
    writeUsers(
      readUsers().map((u) =>
        u.email === mail ? { ...u, verified: true, code: undefined, codeUntil: undefined } : u
      )
    );
    const s: Session = { email: mail, guest: false };
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
    setPendingEmail("");
  }, []);

  const issueCode = useCallback(async (email: string) => {
    const code = makeCode();
    const until = Date.now() + 10 * 60 * 1000; // 10 daqiqa amal qiladi

    const users = readUsers().map((u) =>
      u.email === email ? { ...u, code, codeUntil: until } : u
    );
    writeUsers(users);

    setPendingEmail(email);

    const result = await sendCodeEmail(email, code);
    setLastSend(result);
    return result;
  }, []);

  const signUp = useCallback(
    async (email: string, parol: string) => {
      const mail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(mail)) return "Email manzil noto'g'ri ko'rinadi.";
      const passProblem = passwordError(parol);
      if (passProblem) return passProblem;

      const users = readUsers();
      const found = users.find((u) => u.email === mail);
      if (found?.verified) return "Bu email allaqachon ro'yxatdan o'tgan. Kirish bo'limidan foydalaning.";

      const fresh: AuthUser = {
        email: mail,
        verified: false,
        parolHash: hash(parol),
        createdAt: new Date().toISOString(),
      };
      writeUsers([...users.filter((u) => u.email !== mail), fresh]);

      // Pochta xizmati javob bermasa kod kelmaydi — o'quvchi kirolmay qolmasin
      // uchun hisobni darhol faollashtiramiz (loyiha hammasi shu qurilmada).
      const res = await issueCode(mail);
      if (!res.sent) activate(mail);
      return null;
    },
    [issueCode, activate]
  );

  const confirmCode = useCallback(
    async (code: string) => {
      const mail = pendingEmail || session?.email || "";
      if (!mail) return "Avval emailni kiriting.";

      const users = readUsers();
      const target = users.find((u) => u.email === mail);
      if (!target?.code) return "Kod topilmadi. Qaytadan yuboring.";
      if (Date.now() > (target.codeUntil || 0)) return "Kod muddati tugadi. Qaytadan yuboring.";
      if (target.code !== code.trim()) return "Kod noto'g'ri. Yana bir marta urinib ko'ring.";

      activate(mail);
      return null;
    },
    [pendingEmail, session, activate]
  );
  const resend = useCallback(async () => {
    const mail = pendingEmail || session?.email || "";
    if (mail) await issueCode(mail);
  }, [pendingEmail, session, issueCode]);

  const signIn = useCallback(
    async (email: string, parol: string) => {
      const mail = email.trim().toLowerCase();
      const found = readUsers().find((u) => u.email === mail);
      if (!found) return "Bunday email topilmadi. Ro'yxatdan o'ting.";
      if (found.parolHash !== hash(parol)) return "Parol noto'g'ri.";

      if (!found.verified) {
        const res = await issueCode(mail);
        if (!res.sent) {
          activate(mail); // kod kela olmaydi — to'g'ridan-to'g'ri kiritamiz
          return null;
        }
        return "Email hali tasdiqlanmagan. Yuborilgan kodni kiriting.";
      }

      const s: Session = { email: mail, guest: false };
      localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      setSession(s);
      return null;
    },
    [issueCode, activate]
  );

  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const continueAsGuest = useCallback(() => {
    const s: Session = { email: null, guest: true };
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSession(s);
  }, []);

  const value: AuthValue = {
    ready,
    user,
    session,
    pendingEmail,
    lastSend,
    signUp,
    confirmCode,
    resend,
    signIn,
    signOut,
    continueAsGuest,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth faqat AuthProvider ichida ishlaydi");
  return ctx;
}
