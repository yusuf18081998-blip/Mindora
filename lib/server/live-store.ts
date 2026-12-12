import { Redis } from "@upstash/redis";
import type { LiveQuestion } from "@/lib/types";

/**
 * Jonli sinf (Kahoot uslubi) uchun xonalar ombori.
 *
 * Ikki rejimda ishlaydi:
 *  1) Bepul bulut (Upstash Redis) — .env da UPSTASH_REDIS_REST_URL va
 *     UPSTASH_REDIS_REST_TOKEN bo'lsa. Vercel kabi serverless muhitda
 *     xotira saqlanmaydi, shuning uchun xonalar Redis'da turadi.
 *  2) Oddiy xotira (Map) — kalitlar bo'lmasa, kompyuterda ishlaganda.
 *
 * Redis — internet orqali ishlaydigan kalit-qiymat bazasi (key-value store).
 */

export interface LivePlayer {
  id: string;
  name: string;
  score: number;
  answers: Record<number, { choice: number; correct: boolean; ms: number }>;
}

export interface LiveRoom {
  code: string;
  title: string;
  questions: LiveQuestion[];
  hostToken: string;
  index: number;
  status: "lobby" | "question" | "reveal" | "finished";
  players: Record<string, LivePlayer>;
  createdAt: number;
  questionStartedAt: number;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const TTL_SECONDS = 3 * 60 * 60; // xona 3 soatdan keyin o'chadi

/* ------------------------------ Ombor qatlami ------------------------------ */

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

/** Bulut (Redis) ishlatilyaptimi — /api/live/status shuni ko'rsatadi. */
export const usingCloud = redis !== null;

const memory = new Map<string, LiveRoom>();

async function loadRoom(code: string): Promise<LiveRoom | undefined> {
  if (redis) {
    const room = await redis.get<LiveRoom>(`live:${code}`);
    return room ?? undefined;
  }
  return memory.get(code);
}

async function saveRoom(room: LiveRoom): Promise<void> {
  if (redis) {
    await redis.set(`live:${room.code}`, room, { ex: TTL_SECONDS });
    return;
  }
  memory.set(room.code, room);
  for (const [code, r] of memory) {
    if (Date.now() - r.createdAt > TTL_SECONDS * 1000) memory.delete(code);
  }
}

/* -------------------------------- Yordamchilar -------------------------------- */

export function makeCode(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return code;
}

export async function createRoom(title: string, questions: LiveQuestion[]): Promise<LiveRoom> {
  let code = makeCode();
  while (await loadRoom(code)) code = makeCode();

  const room: LiveRoom = {
    code,
    title,
    questions,
    hostToken: Math.random().toString(36).slice(2, 10),
    index: 0,
    status: "lobby",
    players: {},
    createdAt: Date.now(),
    questionStartedAt: 0,
  };
  await saveRoom(room);
  return room;
}

export async function getRoom(code: string): Promise<LiveRoom | undefined> {
  return loadRoom(code.toUpperCase());
}

/** Xonani o'zgartirib, saqlab qo'yish (javob, keyingi savol va h.k.) */
export async function updateRoom(room: LiveRoom): Promise<void> {
  await saveRoom(room);
}

export function leaderboard(room: LiveRoom) {
  return Object.values(room.players)
    .map((p) => ({ id: p.id, name: p.name, score: p.score }))
    .sort((a, b) => b.score - a.score);
}

/** Host uchun xona holati: to'g'ri javoblar va statistika bilan */
export function hostView(room: LiveRoom) {
  const current = room.questions[room.index];
  const players = Object.values(room.players);
  const counts = current ? current.options.map(() => 0) : [];
  let answered = 0;

  for (const p of players) {
    const a = p.answers[room.index];
    if (a) {
      answered++;
      if (counts[a.choice] !== undefined) counts[a.choice]++;
    }
  }

  return {
    code: room.code,
    title: room.title,
    status: room.status,
    index: room.index,
    total: room.questions.length,
    question: current
      ? {
          text: current.text,
          options: current.options,
          correct: room.status === "reveal" || room.status === "finished" ? current.correct : -1,
        }
      : null,
    counts,
    answered,
    players: leaderboard(room),
  };
}

/** O'yinchi uchun ko'rinish: to'g'ri javob yashiriladi */
export function playerView(room: LiveRoom, playerId: string) {
  const player = room.players[playerId];
  const current = room.questions[room.index];
  const myAnswer = player?.answers[room.index];

  return {
    code: room.code,
    title: room.title,
    status: room.status,
    index: room.index,
    total: room.questions.length,
    question: current ? { text: current.text, options: current.options } : null,
    correct: room.status === "reveal" || room.status === "finished" ? current?.correct ?? -1 : -1,
    myAnswer: myAnswer ? { choice: myAnswer.choice, correct: myAnswer.correct } : null,
    score: player?.score ?? 0,
    rank:
      leaderboard(room).findIndex((p) => p.id === playerId) + 1 || Object.keys(room.players).length,
    players: Object.values(room.players).length,
  };
}
