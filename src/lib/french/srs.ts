"use client";
import { WORDS, type Level } from "./data";

/** SM-2 spaced repetition, plus streak and XP. Everything stays in localStorage. */
export interface Card { ef: number; n: number; interval: number; due: string; lapses: number; seen: number }
export interface Progress {
  v: 1;
  cards: Record<string, Card>;
  xp: number;
  streak: number;
  best: number;
  lastDay: string;
  verbs: Record<string, { ok: number; bad: number }>;
  gender: { ok: number; bad: number; best: number };
  log: Record<string, number>; // day -> answers
}

const KEY = "arrakis-arena:french:v1";
export const todayStr = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
const addDays = (day: string, n: number) => { const d = new Date(day + "T12:00:00"); d.setDate(d.getDate() + n); return todayStr(d); };

const fresh = (): Progress => ({ v: 1, cards: {}, xp: 0, streak: 0, best: 0, lastDay: "", verbs: {}, gender: { ok: 0, bad: 0, best: 0 }, log: {} });

export function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const p = JSON.parse(raw) as Progress;
    return p && p.v === 1 ? { ...fresh(), ...p } : fresh();
  } catch { return fresh(); }
}
export function save(p: Progress) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } }

export function exportJson(p: Progress) { return JSON.stringify(p, null, 2); }
export function importJson(text: string): Progress | null {
  try { const p = JSON.parse(text); return p && p.v === 1 && typeof p.cards === "object" ? { ...fresh(), ...p } : null; } catch { return null; }
}

/** Mark that the learner did something today: keeps the streak honest. */
export function touch(p: Progress): Progress {
  const t = todayStr();
  if (p.lastDay === t) return p;
  const streak = p.lastDay === addDays(t, -1) ? p.streak + 1 : 1;
  return { ...p, lastDay: t, streak, best: Math.max(p.best, streak) };
}
export const liveStreak = (p: Progress) => { const t = todayStr(); return p.lastDay === t || p.lastDay === addDays(t, -1) ? p.streak : 0; };

/** SM-2 with quality 0..5. Below 3 the card restarts tomorrow. */
export function review(card: Card | undefined, quality: number): Card {
  const c = card ?? { ef: 2.5, n: 0, interval: 0, due: todayStr(), lapses: 0, seen: 0 };
  let { ef, n, interval, lapses } = c;
  if (quality < 3) { n = 0; interval = 1; lapses += 1; }
  else {
    n += 1;
    interval = n === 1 ? 1 : n === 2 ? 3 : Math.round(interval * ef);
    ef = Math.max(1.3, ef + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  }
  return { ef, n, interval, lapses, seen: c.seen + 1, due: addDays(todayStr(), interval) };
}

export function answer(p: Progress, id: string, ok: boolean, xp = 10): Progress {
  const t = todayStr();
  const next = touch({ ...p });
  next.cards = { ...p.cards, [id]: review(p.cards[id], ok ? 4 : 1) };
  next.xp = p.xp + (ok ? xp : 1);
  next.log = { ...p.log, [t]: (p.log[t] ?? 0) + 1 };
  return next;
}

export const isDue = (c: Card | undefined) => !!c && c.due <= todayStr();
export const isKnown = (c: Card | undefined) => !!c && c.interval >= 6;

export function ranks(xp: number): { level: Level; name: string; next: number | null } {
  if (xp < 400) return { level: "A1", name: "Sietch initiate", next: 400 };
  if (xp < 1500) return { level: "A2", name: "Fedaykin", next: 1500 };
  return { level: "B1", name: "Muad'Dib", next: null };
}
export const LEVELS: Level[] = ["A1", "A2", "B1"];
export const unlocked = (xp: number): Level[] => (xp < 400 ? ["A1"] : xp < 1500 ? ["A1", "A2"] : ["A1", "A2", "B1"]);

/** Build a session: due cards first, then new words from the unlocked levels. */
export function plan(p: Progress, size = 10, levels: Level[] = unlocked(p.xp)): string[] {
  const due = WORDS.filter((w) => isDue(p.cards[w.id])).sort((a, b) => p.cards[a.id].due.localeCompare(p.cards[b.id].due));
  const fresh = WORDS.filter((w) => !p.cards[w.id] && levels.includes(w.level));
  return [...due, ...fresh].slice(0, size).map((w) => w.id);
}
export const dueCount = (p: Progress) => WORDS.filter((w) => isDue(p.cards[w.id])).length;

export const shuffle = <T,>(a: T[]): T[] => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
