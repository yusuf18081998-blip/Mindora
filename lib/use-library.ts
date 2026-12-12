"use client";

import { useCallback, useEffect, useState } from "react";
import type { LibraryEntry } from "@/lib/types";

const LIB_KEY = "mendora.library";
const STATS_KEY = "mendora.stats";

/** localStorage'dan kutubxonani o'qish (brauzerda) */
export function readLibrary(): LibraryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LIB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LibraryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLibrary(items: LibraryEntry[]) {
  window.localStorage.setItem(LIB_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("mendora:library"));
}

export interface Stats {
  tests: number;
  games: number;
}

export function readStats(): Stats {
  if (typeof window === "undefined") return { tests: 0, games: 0 };
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Stats>) : {};
    return { tests: parsed.tests ?? 0, games: parsed.games ?? 0 };
  } catch {
    return { tests: 0, games: 0 };
  }
}

export function bumpStat(key: keyof Stats, by = 1) {
  const stats = readStats();
  stats[key] += by;
  window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  window.dispatchEvent(new Event("mendora:stats"));
}

/** React ichida kutubxona bilan ishlash uchun hook */
export function useLibrary() {
  const [items, setItems] = useState<LibraryEntry[]>([]);
  const [ready, setReady] = useState(false);

  const reload = useCallback(() => {
    setItems(readLibrary());
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
    const onChange = () => reload();
    window.addEventListener("mendora:library", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("mendora:library", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [reload]);

  const save = useCallback((entry: LibraryEntry) => {
    const current = readLibrary();
    const next = [entry, ...current.filter((e) => e.id !== entry.id)].slice(0, 60);
    writeLibrary(next);
    setItems(next);
  }, []);

  const remove = useCallback((id: string) => {
    const next = readLibrary().filter((e) => e.id !== id);
    writeLibrary(next);
    setItems(next);
  }, []);

  return { items, ready, save, remove, reload };
}

export function useStats() {
  const [stats, setStats] = useState<Stats>({ tests: 0, games: 0 });
  useEffect(() => {
    const sync = () => setStats(readStats());
    sync();
    window.addEventListener("mendora:stats", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("mendora:stats", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return stats;
}
