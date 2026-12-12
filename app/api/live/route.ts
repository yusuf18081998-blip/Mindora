import { NextResponse } from "next/server";
import { QUESTION_SETS } from "@/lib/mock-data";
import {
  createRoom,
  getRoom,
  hostView,
  leaderboard,
  playerView,
  updateRoom,
  type LiveRoom,
} from "@/lib/server/live-store";
import type { LiveQuestion } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Savolga javob uchun ball: to'g'ri bo'lsa tezlikka qarab 300-1000 */
function pointsForCorrect(room: LiveRoom): number {
  const elapsed = Math.max(0, Date.now() - room.questionStartedAt);
  const speedBonus = Math.max(0, 700 - Math.floor(elapsed / 100) * 10);
  return 300 + speedBonus;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = (url.searchParams.get("code") || "").toUpperCase();
  const hostToken = url.searchParams.get("token") || "";
  const playerId = url.searchParams.get("playerId") || "";

  const room = await getRoom(code);
  if (!room) return NextResponse.json({ error: "Xona topilmadi" }, { status: 404 });

  if (hostToken && hostToken === room.hostToken) {
    return NextResponse.json({ role: "host", state: hostView(room) });
  }
  if (playerId && room.players[playerId]) {
    return NextResponse.json({ role: "player", state: playerView(room, playerId) });
  }
  return NextResponse.json({
    role: "guest",
    state: {
      code: room.code,
      title: room.title,
      status: room.status,
      players: Object.values(room.players).map((p) => p.name).slice(0, 30),
      total: room.questions.length,
    },
  });
}

interface Body {
  action: "create" | "join" | "answer" | "start" | "next" | "end";
  code?: string;
  token?: string;
  playerId?: string;
  name?: string;
  title?: string;
  setId?: string;
  questions?: LiveQuestion[];
  choice?: number;
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: "JSON noto'g'ri" }, { status: 400 });
  }

  /* ---------------------------- XONA YARATISH ---------------------------- */
  if (body.action === "create") {
    const set = QUESTION_SETS.find((s) => s.id === body.setId);
    const questions: LiveQuestion[] =
      body.questions && body.questions.length > 0
        ? body.questions.slice(0, 30)
        : set
          ? set.questions
          : QUESTION_SETS[0].questions;

    const room = await createRoom(body.title || set?.title || "Jonli o'yin", questions);
    return NextResponse.json({ code: room.code, token: room.hostToken, state: hostView(room) });
  }

  const room = await getRoom((body.code || "").toUpperCase());
  if (!room) return NextResponse.json({ error: "Xona topilmadi" }, { status: 404 });

  /* ------------------------------ KIRISH ------------------------------ */
  if (body.action === "join") {
    const name = (body.name || "").trim().slice(0, 20);
    if (name.length < 2) {
      return NextResponse.json({ error: "Ismingizni kiriting (kamida 2 harf)" }, { status: 400 });
    }
    const taken = Object.values(room.players).some(
      (p) => p.name.toLowerCase() === name.toLowerCase(),
    );
    const playerId = Math.random().toString(36).slice(2, 10);
    room.players[playerId] = {
      id: playerId,
      name: taken ? `${name} 2` : name,
      score: 0,
      answers: {},
    };
    await updateRoom(room);
    return NextResponse.json({ playerId, state: playerView(room, playerId) });
  }

  /* --------------------------- JAVOB YUBORISH --------------------------- */
  if (body.action === "answer") {
    const player = room.players[body.playerId || ""];
    if (!player) return NextResponse.json({ error: "O'yinchi topilmadi" }, { status: 404 });
    if (room.status !== "question") {
      return NextResponse.json({ error: "Savol hali faol emas" }, { status: 409 });
    }
    if (player.answers[room.index]) {
      return NextResponse.json({ state: playerView(room, player.id), already: true });
    }

    const current = room.questions[room.index];
    const choice = Number(body.choice);
    const correct = choice === current.correct;
    if (correct) player.score += pointsForCorrect(room);
    player.answers[room.index] = { choice, correct, ms: Date.now() - room.questionStartedAt };

    // Hammasi javob bergan bo'lsa, avtomatik natijani ko'rsatamiz
    if (Object.keys(room.players).every((id) => room.players[id].answers[room.index])) {
      room.status = "reveal";
    }

    await updateRoom(room);
    return NextResponse.json({
      state: playerView(room, player.id),
      host: hostView(room),
    });
  }

  /* ---------------------------- HOST AMALLARI ---------------------------- */
  if (body.token !== room.hostToken) {
    return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 });
  }

  if (body.action === "start") {
    if (Object.keys(room.players).length === 0) {
      return NextResponse.json({ error: "Hali hech kim qo'shilmadi" }, { status: 409 });
    }
    room.status = "question";
    room.index = 0;
    room.questionStartedAt = Date.now();
    await updateRoom(room);
    return NextResponse.json({ state: hostView(room) });
  }

  if (body.action === "next") {
    if (room.status === "reveal") {
      if (room.index + 1 < room.questions.length) {
        room.index += 1;
        room.status = "question";
        room.questionStartedAt = Date.now();
      } else {
        room.status = "finished";
      }
    } else {
      room.status = "reveal";
    }
    await updateRoom(room);
    return NextResponse.json({ state: hostView(room), board: leaderboard(room) });
  }

  if (body.action === "end") {
    room.status = "finished";
    await updateRoom(room);
    return NextResponse.json({ state: hostView(room), board: leaderboard(room) });
  }

  return NextResponse.json({ error: "Noma'lum amal" }, { status: 400 });
}
