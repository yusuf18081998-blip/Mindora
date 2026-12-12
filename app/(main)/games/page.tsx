"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Gamepad2,
  RotateCcw,
  Sword,
  Timer,
  Zap,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge, Input } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n";
import { TEST_SETS } from "@/lib/mock-data";
import { MATCH_PAIRS, TRUE_FALSE, aiAccuracy, randomMathTask } from "@/lib/mock-games";
import { bumpStat } from "@/lib/use-library";
import { cn } from "@/lib/utils";

type GameId = "menu" | "duel" | "blitz" | "match" | "math";

const GAMES: { id: GameId; title: string; text: string; icon: typeof Sword }[] = [
  { id: "duel", title: "Bilim dueli", text: "AI raqib bilan savol-javob", icon: Sword },
  { id: "blitz", title: "60 soniya", text: "To'g'ri yoki noto'g'ri — tez!", icon: Timer },
  { id: "match", title: "Juftini top", text: "Atama va ta'rifni ulang", icon: Check },
  { id: "math", title: "Tez matematika", text: "Misolni yozib javob bering", icon: Zap },
];

/** Ro'yxatni aralashtirish (Fisher-Yates) */
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function GamesPage() {
  const { t } = useI18n();
  const [game, setGame] = useState<GameId>("menu");

  return (
    <>
      <PageHeader
        title={t("games.title")}
        subtitle={t("games.subtitle")}
        icon={<Gamepad2 className="h-5 w-5" />}
        actions={
          game !== "menu" ? (
            <Button variant="outline" onClick={() => setGame("menu")}>
              <RotateCcw className="h-4 w-4" />
              {t("common.back")}
            </Button>
          ) : undefined
        }
      />

      {game === "menu" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {GAMES.map((g) => (
            <Card key={g.id} className="flex flex-col gap-3 p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <g.icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-ink-900">{g.title}</h2>
                <p className="text-sm text-ink-500">{g.text}</p>
              </div>
              <Button className="mt-auto w-full" onClick={() => setGame(g.id)}>
                Boshlash
              </Button>
            </Card>
          ))}
        </div>
      )}

      {game === "duel" && <Duel />}
      {game === "blitz" && <Blitz />}
      {game === "match" && <MatchGame />}
      {game === "math" && <MathGame />}
    </>
  );
}

/* ============================ 1. BILIM DUELI ============================ */

interface DuelQuestion {
  id: string;
  text: string;
  options: string[];
  correct: number;
}

function Duel() {
  const pool = useMemo<DuelQuestion[]>(
    () =>
      shuffle(
        TEST_SETS.flatMap((set) =>
          set.questions.map((q) => ({
            id: q.id,
            text: q.text,
            options: q.options,
            correct: q.correct,
          })),
        ),
      ).slice(0, 6),
    [],
  );

  const accuracy = useMemo(() => aiAccuracy("Mendora AI"), []);
  const [index, setIndex] = useState(0);
  const [mine, setMine] = useState(0);
  const [ai, setAi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [aiPick, setAiPick] = useState<number | null>(null);

  const question = pool[index];
  const finished = index >= pool.length;

  function answer(option: number) {
    if (picked !== null || !question) return;
    setPicked(option);

    // AI ham javob beradi: ehtimolga qarab to'g'ri yoki xato variantni tanlaydi
    const aiCorrect = Math.random() < accuracy;
    const aiChoice = aiCorrect
      ? question.correct
      : shuffle(question.options.map((_, i) => i).filter((i) => i !== question.correct))[0];
    setAiPick(aiChoice);

    const winMe = option === question.correct;
    const winAi = aiChoice === question.correct;
    if (winMe) setMine((v) => v + 1);
    if (winAi) setAi((v) => v + 1);
  }

  function next() {
    setPicked(null);
    setAiPick(null);
    setIndex((i) => {
      const n = i + 1;
      if (n === pool.length) bumpStat("games");
      return n;
    });
  }

  if (finished) {
    return (
      <Card className="space-y-3 p-6 text-center">
        <p className="text-lg font-bold text-ink-900">
          {mine > ai ? "Siz yutdingiz! 🎉" : mine === ai ? "Durrang 🤝" : "AI yutdi 🤖"}
        </p>
        <p className="text-3xl font-extrabold text-brand-700">
          {mine} <span className="text-lg text-ink-400">: {ai}</span>
        </p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RotateCcw className="h-4 w-4" /> Yana o'ynash
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <Badge tone="brand">Siz: {mine}</Badge>
        <p className="text-xs font-semibold text-ink-500">
          {index + 1} / {pool.length}
        </p>
        <Badge tone="slate">AI: {ai}</Badge>
      </div>

      <Card className="p-5">
        <p className="text-base font-semibold text-ink-900">{question.text}</p>
      </Card>

      <div className="grid gap-2 sm:grid-cols-2">
        {question.options.map((option, i) => {
          const isCorrect = i === question.correct;
          const chosen = picked === i;
          const aiChose = aiPick === i;
          return (
            <button
              key={i}
              onClick={() => answer(i)}
              disabled={picked !== null}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl border p-3 text-left text-sm font-medium transition",
                picked === null
                  ? "border-ink-200 bg-white text-ink-700 hover:border-brand-300"
                  : isCorrect
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : chosen
                      ? "border-rose-300 bg-rose-50 text-rose-700"
                      : "border-ink-200 bg-white text-ink-500",
              )}
            >
              <span>{option}</span>
              <span className="flex items-center gap-1">
                {aiChose && <Badge tone="slate">AI</Badge>}
                {chosen && <Badge tone="brand">Siz</Badge>}
              </span>
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <Button className="w-full" onClick={next}>
          Keyingi <Check className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

/* ========================== 2. 60 SONIYA BLITZ ========================== */

function Blitz() {
  const items = useMemo(() => shuffle(TRUE_FALSE), []);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const running = left > 0 && index < items.length;
  const item = items[index];

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, left]);

  useEffect(() => {
    if (running) return;
    bumpStat("games");
    // O'yin tugaganda faqat bir marta hisoblanadi
  }, [running]);

  function answer(value: boolean) {
    if (!running) return;
    if (value === item.answer) setScore((s) => s + 1);
    setFeedback(item.note);
    window.setTimeout(() => {
      setFeedback(null);
      setIndex((i) => i + 1);
    }, 700);
  }

  if (!running) {
    return (
      <Card className="space-y-3 p-6 text-center">
        <p className="text-lg font-bold text-ink-900">Vaqt tugadi!</p>
        <p className="text-3xl font-extrabold text-brand-700">{score} ball</p>
        <Button variant="outline" onClick={() => { setScore(0); setIndex(0); setLeft(60); }}>
          <RotateCcw className="h-4 w-4" /> Yana o'ynash
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Badge tone={left < 15 ? "rose" : "brand"}>
          <Timer className="h-3.5 w-3.5" /> {left}s
        </Badge>
        <Badge tone="green">{score} ball</Badge>
      </div>

      <Card className="grid place-items-center gap-2 p-8 text-center">
        <p className="text-lg font-semibold text-ink-900">{item.text}</p>
        {feedback && <p className="text-xs text-ink-500">{feedback}</p>}
      </Card>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => answer(true)}>
          <Check className="h-4 w-4" /> To'g'ri
        </Button>
        <Button variant="danger" onClick={() => answer(false)}>
          <X className="h-4 w-4" /> Noto'g'ri
        </Button>
      </div>
    </div>
  );
}

/* =========================== 3. JUFTINI TOP =========================== */

function MatchGame() {
  const [round, setRound] = useState(0);
  // Bitta turda 5 juftlik olinadi, keyin atamalar va ta'riflar alohida aralashtiriladi
  const pairs = useMemo(() => shuffle(MATCH_PAIRS).slice(0, 5), [round]);
  const terms = useMemo(() => shuffle(pairs), [pairs]);
  const defs = useMemo(() => shuffle(pairs), [pairs]);
  const [activeTerm, setActiveTerm] = useState<string | null>(null);
  const [solved, setSolved] = useState<string[]>([]);
  const [wrongId, setWrongId] = useState<string | null>(null);

  const done = solved.length === 5;

  function pickTerm(id: string) {
    setActiveTerm(id);
    setWrongId(null);
  }

  function pickDef(id: string) {
    if (!activeTerm) return;
    if (id === activeTerm) {
      setSolved((s) => [...s, id]);
      setActiveTerm(null);
      if (solved.length + 1 === 5) bumpStat("games");
    } else {
      setWrongId(id);
      window.setTimeout(() => setWrongId(null), 500);
    }
  }

  function restart() {
    setRound((r) => r + 1);
    setSolved([]);
    setActiveTerm(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink-700">
          {done ? "Hammasi topildi! 🎉" : "Chapdan atamani, o'ngdan ta'rifni tanlang"}
        </p>
        <Badge tone="brand">
          {solved.length} / 5
        </Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          {terms.map((p) => (
            <button
              key={p.id}
              onClick={() => pickTerm(p.id)}
              disabled={solved.includes(p.id)}
              className={cn(
                "w-full rounded-xl border p-3 text-left text-sm font-semibold transition",
                solved.includes(p.id)
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : activeTerm === p.id
                    ? "border-brand-500 bg-brand-50 text-brand-800"
                    : "border-ink-200 bg-white text-ink-800 hover:border-brand-300",
              )}
            >
              {p.term}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {defs.map((p) => (
            <button
              key={p.id}
              onClick={() => pickDef(p.id)}
              disabled={solved.includes(p.id)}
              className={cn(
                "w-full rounded-xl border p-3 text-left text-sm transition",
                solved.includes(p.id)
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : wrongId === p.id
                    ? "border-rose-300 bg-rose-50 text-rose-700"
                    : "border-ink-200 bg-white text-ink-700 hover:border-brand-300",
              )}
            >
              {p.definition}
            </button>
          ))}
        </div>
      </div>

      <Button variant="outline" onClick={restart}>
        <RotateCcw className="h-4 w-4" /> Qaytadan
      </Button>
    </div>
  );
}

/* ========================== 4. TEZ MATEMATIKA ========================== */

function MathGame() {
  const [task, setTask] = useState(() => randomMathTask());
  const [value, setValue] = useState("");
  const [score, setScore] = useState(0);
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle");

  function check() {
    const num = Number(value.replace(",", ".").trim());
    if (value.trim() === "" || Number.isNaN(num)) return;
    if (num === task.answer) {
      setScore((s) => s + 1);
      setState("ok");
      bumpStat("games");
    } else {
      setState("bad");
    }
    window.setTimeout(() => {
      setTask(randomMathTask());
      setValue("");
      setState("idle");
    }, 700);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Badge tone="green">{score} ball</Badge>
        <Badge tone="slate">Ketma-ket to'g'ri javob</Badge>
      </div>

      <Card className="space-y-3 p-6 text-center">
        <p className="text-2xl font-extrabold text-ink-900">{task.text}</p>
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") check();
          }}
          inputMode="numeric"
          placeholder="Javob"
          className={cn(
            "mx-auto max-w-[200px] text-center text-lg",
            state === "ok" && "border-emerald-400",
            state === "bad" && "border-rose-400",
          )}
        />
        <Button onClick={check} className="mx-auto">
          Tekshirish
        </Button>
        {state === "bad" && (
          <p className="text-sm font-semibold text-rose-600">To'g'ri javob: {task.answer}</p>
        )}
      </Card>
    </div>
  );
}
