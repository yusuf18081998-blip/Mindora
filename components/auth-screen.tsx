"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Mail, KeyRound, Loader2, ShieldCheck, Sparkles, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { checkPassword } from "@/lib/password";
import { cn } from "@/lib/utils";

type Mode = "signup" | "login";

const inputClass =
  "w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm text-ink-900 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

function Err({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
      {text}
    </p>
  );
}

/** EmailJS kalitlarini kiritish oynasi olib tashlandi: foydalanuvchi hech narsa sozlamaydi. */

const BAR_COLORS = [
  "bg-red-400",
  "bg-red-400",
  "bg-amber-400",
  "bg-lime-500",
  "bg-emerald-500",
  "bg-emerald-600",
];

/** Parol kuchini ko'rsatuvchi kichik indikator (5 ta bo'lak). */
function PassMeter({ parol }: { parol: string }) {
  const c = checkPassword(parol);
  if (!parol) return null;

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              i < c.score ? BAR_COLORS[c.score] : "bg-ink-100"
            )}
          />
        ))}
      </div>
      <p
        className={cn(
          "text-[11px] font-bold",
          c.score >= 4 ? "text-emerald-600" : c.score >= 2 ? "text-amber-600" : "text-red-600"
        )}
      >
        {c.label}
      </p>
      {!c.ok && (
        <ul className="space-y-0.5 text-[11px] text-ink-500">
          {c.failed.map((r) => (
            <li key={r.id}>— {r.label}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AuthScreen({ initialMode = "signup" }: { initialMode?: Mode }) {
  const auth = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [step, setStep] = useState<"form" | "code">("form");
  const [email, setEmail] = useState("");
  const [parol, setParol] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  // Kirish muvaffaqiyatli bo'lsa (yoki mehmon rejimi) ilovaga o'tamiz
  useEffect(() => {
    if (auth.ready && auth.session) router.replace("/home");
  }, [auth.ready, auth.session, router]);

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const msg = mode === "signup" ? await auth.signUp(email, parol) : await auth.signIn(email, parol);

    // Kirishda email tasdiqlanmagan bo'lsa xato emas, kod bosqichiga o'tamiz
    if (msg && mode === "login" && msg.includes("tasdiqlanmagan")) {
      setStep("code");
      setError("");
    } else if (msg) {
      setError(msg);
    } else if (mode === "signup") {
      setStep("code");
    }
    setBusy(false);
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const msg = await auth.confirmCode(code);
    if (msg) setError(msg);
    setBusy(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-fuchsia-50 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 text-white shadow-pop">
            <Sparkles className="h-7 w-7" />
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink-900">Mendora</h1>
          <p className="mt-1 text-sm text-ink-500">Slayd, hujjat va testlar — bitta ilovada</p>
        </div>

        <div className="rounded-2xl border border-ink-200 bg-white p-5 shadow-pop sm:p-6">
          {step === "form" ? (
            <>
              <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-ink-100 p-1">
                {(["signup", "login"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setMode(m);
                      setError("");
                    }}
                    className={cn(
                      "rounded-lg py-2 text-sm font-bold transition",
                      mode === m ? "bg-white text-brand-700 shadow-sm" : "text-ink-500"
                    )}
                  >
                    {m === "signup" ? "Ro'yxatdan o'tish" : "Kirish"}
                  </button>
                ))}
              </div>

              <form onSubmit={submitForm} className="space-y-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-ink-600">Email</span>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ink-400" />
                    <input
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ism@gmail.com"
                      className={cn(inputClass, "pl-9")}
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-ink-600">Parol</span>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ink-400" />
                    <input
                      type={showPass ? "text" : "password"}
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      required
                      value={parol}
                      onChange={(e) => setParol(e.target.value)}
                      placeholder="Misol: Navi2024!"
                      className={cn(inputClass, "pl-9 pr-10")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      aria-label={showPass ? "Parolni yashirish" : "Parolni ko'rish"}
                      className="absolute right-2 top-2.5 rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-600"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {mode === "signup" && <PassMeter parol={parol} />}
                </label>

                <Err text={error} />

                <button
                  type="submit"
                  disabled={busy || (mode === "signup" && !checkPassword(parol).ok)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {mode === "signup" ? "Ro'yxatdan o'tish" : "Kirish"}
                </button>
              </form>
            </>
          ) : (
            <>
              <button
                onClick={() => {
                  setStep("form");
                  setError("");
                }}
                className="mb-3 flex items-center gap-1 text-xs font-bold text-ink-400 hover:text-ink-600"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Orqaga
              </button>

              <h2 className="text-lg font-extrabold text-ink-900">Emailni tasdiqlang</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-500">
                {auth.lastSend?.sent
                  ? `${auth.pendingEmail || email} manziliga 6 xonali kod yuborildi. Spam papkasini ham tekshiring.`
                  : "Kod emailga yuborilmadi (internet yoki pochta xizmati javob bermadi). «Orqaga» bosib qayta urinib ko'ring yoki mehmon sifatida davom eting."}
              </p>

              {auth.lastSend && !auth.lastSend.sent && (
                <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                  Sabab:{" "}
                  {auth.lastSend.reason === "offline"
                    ? "internet yo'q"
                    : "pochta xizmati javob bermadi"}
                </p>
              )}

              <form onSubmit={submitCode} className="mt-3 space-y-3">
                <input
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="● ● ● ● ● ●"
                  className={cn(inputClass, "text-center text-xl font-extrabold tracking-[0.4em]")}
                />
                <Err text={error} />
                <button
                  type="submit"
                  disabled={busy || code.length !== 6}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  Tasdiqlash
                </button>
                <button
                  type="button"
                  onClick={() => auth.resend()}
                  className="w-full text-xs font-bold text-brand-700 hover:underline"
                >
                  Kodni qayta yuborish
                </button>
              </form>
            </>
          )}

          <div className="mt-5 border-t border-ink-100 pt-3 text-center">
            <button
              onClick={() => auth.continueAsGuest()}
              className="text-xs font-semibold text-ink-400 hover:text-ink-600"
            >
              Mehmon sifatida davom etish
            </button>
          </div>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-400">
          <ShieldCheck className="h-3.5 w-3.5" /> Ma'lumotlar faqat shu qurilmada saqlanadi
        </p>
      </div>
    </div>
  );
}
