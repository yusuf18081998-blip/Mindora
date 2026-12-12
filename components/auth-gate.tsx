"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth";

/**
 * Kirish devori: foydalanuvchi tizimga kirmagan bo'lsa,
 * ilova o'rniga alohida /login sahifasiga yuboriladi.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { ready, session } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !session) router.replace("/login");
  }, [ready, session, router]);

  if (!ready || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <span className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-fuchsia-600 text-white">
          <Sparkles className="h-7 w-7" />
        </span>
      </div>
    );
  }

  return <>{children}</>;
}
