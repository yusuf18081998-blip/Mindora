import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Gamepad2,
  ListChecks,
  Presentation,
  Smartphone,
  Sparkles,
} from "lucide-react";

/** Ochiq (login talab qilmaydigan) boshlang'ich sahifa. */
export const metadata = {
  title: "Mendora — o'quv va AI yordamchi platforma",
};

const TOOLS = [
  {
    icon: Presentation,
    title: "Slaydlar",
    text: "Mavzu yozing — reja, 25 tagacha slayd va PPTX fayl tayyor.",
    color: "from-indigo-500 to-violet-600",
  },
  {
    icon: FileText,
    title: "Hujjatlar",
    text: "Referat, mustaqil ish va kurs ishi: kirish, boblar, xulosa.",
    color: "from-sky-500 to-blue-600",
  },
  {
    icon: ListChecks,
    title: "Testlar",
    text: "Fan bo'yicha testlar, imtihon taymeri va xatolar tahlili.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: Gamepad2,
    title: "O'yinlar",
    text: "Bilim dueli, 60 soniya, juftini top — sinfda jonli o'yin.",
    color: "from-orange-500 to-rose-600",
  },
];

const STEPS = [
  "Ro'yxatdan o'ting — email va parol kifoya.",
  "Fan yoki mavzuni tanlang.",
  "Tayyor natijani yuklab oling yoki o'ynang.",
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Yuqori menyu */}
      <header className="sticky top-0 z-20 border-b border-ink-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.png" alt="Mendora logotipi" className="h-10 w-10 shrink-0 rounded-xl" />
            <span className="text-lg font-extrabold tracking-tight text-ink-900">Mendora</span>
          </Link>

          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2 text-sm font-bold text-ink-600 transition hover:bg-ink-100"
            >
              Kirish
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              Ro'yxatdan o'tish
            </Link>
          </nav>
        </div>
      </header>

      {/* Asosiy qism */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-fuchsia-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-bold text-brand-700">
              <Sparkles className="h-3.5 w-3.5" /> AI yordamchi o'quv platforma
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">
              Slayd, referat va testlar — <span className="text-brand-600">bir daqiqada</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-600">
              O'quvchilar, talabalar va o'qituvchilar uchun. Mavzuni yozing — Mendora reja tuzadi,
              slayd va hujjat tayyorlaydi, test o'tkazadi.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-pop transition hover:bg-brand-700"
              >
                Ro'yxatdan o'tish <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl border border-ink-200 bg-white px-6 py-3 text-sm font-bold text-ink-700 transition hover:bg-ink-50"
              >
                Kirish
              </Link>
              <Link
                href="/download"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-6 py-3 text-sm font-bold text-ink-700 transition hover:bg-ink-50"
              >
                <Smartphone className="h-4 w-4" /> Ilovani yuklab olish
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-ink-500">
              {["Bepul boshlash", "Telefonda ham ishlaydi", "Ma'lumot qurilmada saqlanadi"].map(
                (t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-emerald-600" /> {t}
                  </li>
                )
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* Imkoniyatlar */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-ink-900">
          Nimalar qila oladi?
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map(({ icon: Icon, title, text, color }) => (
            <div
              key={title}
              className="rounded-2xl border border-ink-200 bg-white p-5 transition hover:shadow-pop"
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-base font-extrabold text-ink-900">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Qanday ishlaydi */}
      <section className="bg-ink-50 py-14">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="text-center text-2xl font-extrabold tracking-tight text-ink-900">
            Qanday boshlanadi?
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s} className="rounded-2xl border border-ink-200 bg-white p-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-sm font-extrabold text-white">
                  {i + 1}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-ink-600">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Chaqiruv */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink-900">
          Bugun birinchi slaydingizni yarating
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-ink-500">
          Ro'yxatdan o'tish 30 soniya vaqt oladi. Email kodingiz bilan tasdiqlaysiz.
        </p>
        <Link
          href="/register"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-7 py-3 text-sm font-bold text-white shadow-pop transition hover:bg-brand-700"
        >
          Bepul ro'yxatdan o'tish <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-ink-100 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Mendora</p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:text-ink-600">
              Kirish
            </Link>
            <Link href="/register" className="hover:text-ink-600">
              Ro'yxatdan o'tish
            </Link>
            <Link href="/download" className="hover:text-ink-600">
              Yuklab olish
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
