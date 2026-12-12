import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthScreen } from "@/components/auth-screen";

export const metadata = { title: "Ro'yxatdan o'tish — Mendora" };

export default function RegisterPage() {
  return (
    <main className="relative">
      <Link
        href="/"
        className="absolute left-4 top-4 z-10 inline-flex items-center gap-1 rounded-xl bg-white/80 px-3 py-2 text-xs font-bold text-ink-500 backdrop-blur transition hover:text-ink-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Bosh sahifa
      </Link>
      <AuthScreen initialMode="signup" />
    </main>
  );
}
