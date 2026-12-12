"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Crown, Loader2, Play, Radio, RotateCcw, Users, X } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge, Input, Label, Select } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import { QUESTION_SETS } from "@/lib/mock-data";

/* ------------------------------- Tiplar ------------------------------- */

type Status = "lobby" | "question" | "reveal" | "finished";

interface HostState {
  code: string;
  title: string;
  status: Status;
  index: number;
  total: number;
  question: { text: string; options: string[]; correct: number } | null;
  counts: number[];
  answered: number;
  players: { id: string; name: string; score: number }[];
}

interface PlayerState {
  code: string;
  title: string;
  status: Status;
  index: number;
  total: number;
  question: { text: string; options: string[] } | null;
  correct: number;
  myAnswer: { choice: number; correct: boolean } | null;
  score: number;
  rank: number;
  players: number;
}

const POLL_MS = 1500;

/* ================================ Sahifa ================================ */

export default function LivePage() {
  const { t } = useI18n();
  const [role, setRole] = useState<"choose" | "host" | "player">("choose");

  return (
    <>
      <PageHeader
        title={t("live.title")}
        subtitle={t("live.subtitle")}
        icon={<Radio className="h-5 w-5" />}
        actions={
          role !== "choose" ? (
            <Button variant="outline" onClick={() => setRole("choose")}>
              <RotateCcw className="h-4 w-4" /> Chiqish
            </Button>
          ) : null
        }
      />

      {role === "choose" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="flex flex-col gap-3 p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Play className="h-5 w-5" />
            </span>
            <h2 className="text-base font-bold text-ink-900">O'yin boshlash</h2>
            <p className="text-sm text-ink-500">
              O'qituvchi: xona yaratadi va kodni sinfga aytadi.
            </p>
            <Button className="mt-auto" onClick={() => setRole("host")}>
              Xona yaratish
            </Button>
          </Card>

          <Card className="flex flex-col gap-3 p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
              <Users className="h-5 w-5" />
            </span>
            <h2 className="text-base font-bold text-ink-900">O'yinga qo'shilish</h2>
            <p className="text-sm text-ink-500">
              O'quvchi: 6 harfli kodni kiritib, ismini yozadi.
            </p>
            <Button variant="outline" className="mt-auto" onClick={() => setRole("player")}>
              Kod bilan kirish
            </Button>
          </Card>
        </div>
      )}

      {role === "host" && <HostPanel />}
      {role === "player" && <PlayerPanel />}
    </>
  );
}

/* ============================ O'yinchi (o'quvchi) ============================ */

function PlayerPanel() {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [state, setState] = useState<PlayerState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const join = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", code: code.trim().toUpperCase(), name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xatolik");
      setPlayerId(data.playerId);
      setState(data.state as PlayerState);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  };

  const answer = async (choice: number) => {
    const res = await fetch("/api/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "answer",
        code: code.trim().toUpperCase(),
        playerId,
        choice,
      }),
    });
    const data = await res.json();
    if (res.ok) setState(data.state as PlayerState);
  };

  // Har 1.5 soniyada xona holatini tekshiramiz (jonli rejim shu tarzda ishlaydi)
  useEffect(() => {
    if (!playerId) return;
    const tick = async () => {
      const res = await fetch(
        `/api/live?code=${encodeURIComponent(code.trim().toUpperCase())}&playerId=${playerId}`,
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.state) setState(data.state as PlayerState);
    };
    const id = window.setInterval(tick, POLL_MS);
    return () => window.clearInterval(id);
  }, [playerId, code]);

  if (!playerId) {
    return (
      <Card className="mx-auto max-w-md space-y-4 p-5">
        <div>
          <Label htmlFor="code">Xona kodi</Label>
          <Input
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ABC123"
            maxLength={6}
          />
        </div>
        <div>
          <Label htmlFor="name">Ismingiz</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali" />
        </div>
        {error && <p className="text-sm font-semibold text-rose-600">{error}</p>}
        <Button className="w-full" onClick={join} disabled={busy || code.length < 4 || name.trim().length < 2}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Users className="h-4 w-4" />}
          Qo'shilish
        </Button>
      </Card>
    );
  }

  if (!state) return <p className="text-sm text-ink-500">Yuklanmoqda...</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="brand">Kod: {state.code}</Badge>
        <Badge tone="green">{state.score} ball</Badge>
        <Badge tone="slate">
          {state.rank}-o'rin · {state.players} o'yinchi
        </Badge>
      </div>

      {state.status === "lobby" && (
        <Card className="grid place-items-center gap-2 p-8 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
          <p className="font-bold text-ink-900">Kutyapsiz...</p>
          <p className="text-sm text-ink-500">O'qituvchi o'yinni boshlashini kuting.</p>
        </Card>
      )}

      {(state.status === "question" || state.status === "reveal") && state.question && (
        <>
          <p className="text-xs font-semibold text-ink-500">
            Savol {state.index + 1} / {state.total}
          </p>
          <Card className="p-5">
            <p className="text-base font-semibold text-ink-900">{state.question.text}</p>
          </Card>
          <div className="grid gap-2 sm:grid-cols-2">
            {state.question.options.map((option, i) => {
              const mine = state.myAnswer?.choice === i;
              const isCorrect = state.status === "reveal" && state.correct === i;
              return (
                <button
                  key={i}
                  disabled={!!state.myAnswer || state.status === "reveal"}
                  onClick={() => answer(i)}
                  className={
                    "flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition disabled:cursor-default " +
                    (isCorrect
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : mine
                        ? "border-rose-300 bg-rose-50 text-rose-700"
                        : "border-ink-200 bg-white text-ink-700 hover:bg-ink-50")
                  }
                >
                  <span>{option}</span>
                  {isCorrect && <Check className="h-4 w-4" />}
                  {mine && !isCorrect && <X className="h-4 w-4" />}
                </button>
              );
            })}
          </div>
          {state.myAnswer && state.status !== "reveal" && (
            <p className="text-sm font-semibold text-ink-600">Javobingiz qabul qilindi. Kutib turing...</p>
          )}
        </>
      )}

      {state.status === "finished" && (
        <Card className="grid place-items-center gap-2 p-8 text-center">
          <Crown className="h-8 w-8 text-amber-500" />
          <p className="text-lg font-bold text-ink-900">O'yin tugadi!</p>
          <p className="text-sm text-ink-500">
            Natijangiz: {state.score} ball · {state.rank}-o'rin
          </p>
        </Card>
      )}
    </div>
  );
}

/* ============================= Xona egasi (host) ============================= */

function HostPanel() {
  const [setId, setSetId] = useState(QUESTION_SETS[0].id);
  const [code, setCode] = useState("");
  const [token, setToken] = useState("");
  const [state, setState] = useState<HostState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const codeRef = useRef("");

  const post = useCallback(
    async (body: Record<string, unknown>) => {
      const res = await fetch("/api/live", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xatolik");
      return data;
    },
    [],
  );

  const create = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await post({ action: "create", setId });
      setCode(data.code);
      codeRef.current = data.code;
      setToken(data.token);
      setState(data.state as HostState);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik");
    } finally {
      setBusy(false);
    }
  };

  const act = async (action: "start" | "next" | "end") => {
    try {
      const data = await post({ action, code, token });
      if (data.state) setState(data.state as HostState);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xatolik");
    }
  };

  // Yangi o'yinchilar qo'shilishini ko'rish uchun holatni yangilab turamiz
  useEffect(() => {
    if (!token) return;
    const tick = async () => {
      const res = await fetch(`/api/live?code=${encodeURIComponent(codeRef.current)}&token=${token}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.state) setState(data.state as HostState);
    };
    const id = window.setInterval(tick, POLL_MS);
    return () => window.clearInterval(id);
  }, [token]);

  if (!token || !state) {
    return (
      <Card className="mx-auto max-w-md space-y-4 p-5">
        <div>
          <Label htmlFor="set">Savollar to'plami</Label>
          <Select id="set" value={setId} onChange={(e) => setSetId(e.target.value)}>
            {QUESTION_SETS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </Select>
        </div>
        {error && <p className="text-sm font-semibold text-rose-600">{error}</p>}
        <Button className="w-full" onClick={create} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          Xona yaratish
        </Button>
      </Card>
    );
  }

  const progress = `Savol ${Math.min(state.index + 1, state.total)} / ${state.total}`;

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Xona kodi</p>
          <p className="text-3xl font-extrabold tracking-[0.2em] text-brand-700">{code}</p>
        </div>
        <Badge tone="slate">
          <Users className="h-3.5 w-3.5" /> {state.players.length} o'yinchi
        </Badge>
        <Badge tone="brand">{progress}</Badge>
      </Card>

      {state.status === "lobby" && (
        <Card className="space-y-3 p-5">
          <p className="font-bold text-ink-900">O'yinchilar kutilyapti</p>
          <p className="text-sm text-ink-500">
            Kodni doskaga yozing. O'quvchilar «Jonli sinf» → «Kod bilan kirish» orqali qo'shiladi.
          </p>
          <div className="flex flex-wrap gap-2">
            {state.players.length === 0 ? (
              <span className="text-sm text-ink-400">Hali hech kim yo'q</span>
            ) : (
              state.players.map((p) => (
                <Badge key={p.id} tone="green">
                  {p.name}
                </Badge>
              ))
            )}
          </div>
          <Button onClick={() => act("start")} disabled={state.players.length === 0}>
            <Play className="h-4 w-4" /> O'yinni boshlash
          </Button>
        </Card>
      )}

      {state.status !== "lobby" && state.question && (
        <Card className="space-y-4 p-5">
          <p className="text-base font-semibold text-ink-900">{state.question.text}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {state.question.options.map((option, i) => {
              const isCorrect = state.question!.correct === i;
              const count = state.counts[i] ?? 0;
              return (
                <div
                  key={i}
                  className={
                    "flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm font-semibold " +
                    (isCorrect
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-ink-200 bg-white text-ink-700")
                  }
                >
                  <span>{option}</span>
                  <Badge tone="slate">{count}</Badge>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => act("next")}>
              {state.status === "reveal" ? "Keyingi savol" : "Javobni ko'rsatish"}
            </Button>
            <Button variant="outline" onClick={() => act("end")}>
              Yakunlash
            </Button>
            <span className="text-xs text-ink-500">{state.answered} kishi javob berdi</span>
          </div>
        </Card>
      )}

      {state.status === "finished" && (
        <Card className="space-y-3 p-5">
          <p className="flex items-center gap-2 text-lg font-bold text-ink-900">
            <Crown className="h-5 w-5 text-amber-500" /> Yakuniy jadval
          </p>
          <ol className="space-y-2">
            {state.players.map((p, i) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-xl bg-ink-50 px-4 py-2 text-sm font-semibold text-ink-800"
              >
                <span>
                  {i + 1}. {p.name}
                </span>
                <span>{p.score} ball</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}
