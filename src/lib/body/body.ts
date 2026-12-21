import { addDays, dayStr } from "../srs/scheduler";
/** Gym check-ins and a plain food log. Stored in localStorage under one key and included in backups. */
export const BODY_KEY = "arrakis-arena:body:v1";
export interface Meal { id: string; date: string; time: string; slot: "breakfast" | "lunch" | "supper" | "snack" | "drink"; what: string }
export interface Body { gym: Record<string, string>; restDays: number[]; meals: Meal[]; startDate: string } // gym: date -> what you trained
export const DEFAULT_START = "2027-01-04"; // first Monday of 2027
export const empty = (): Body => ({ gym: {}, restDays: [4], meals: [], startDate: DEFAULT_START }); // 4 = Thursday (0 Sunday)
export function loadBody(s: Storage | null = typeof localStorage === "undefined" ? null : localStorage): Body {
  try { const v = s?.getItem(BODY_KEY); return v ? { ...empty(), ...JSON.parse(v) } : empty(); } catch { return empty(); }
}
export const saveBody = (b: Body, s: Storage | null = typeof localStorage === "undefined" ? null : localStorage) => { try { s?.setItem(BODY_KEY, JSON.stringify(b)); } catch {} };
export const weekday = (d: string) => new Date(d + "T12:00:00").getDay();
export const isRest = (b: Body, d: string) => b.restDays.includes(weekday(d));
/**
 * Streak of training days. Rest days neither break nor extend it, and today does not break it until the day is over.
 * Days before the start date are ignored.
 */
export function gymStreak(b: Body, today = dayStr()): number {
  let d = b.gym[today] ? today : addDays(today, -1), n = 0;
  for (let i = 0; i < 800 && d >= b.startDate; i++, d = addDays(d, -1)) {
    if (b.gym[d]) n++;
    else if (!isRest(b, d)) break;
  }
  return n;
}
/** Sessions in the Monday-to-Sunday week that contains `day`. */
export function weekCount(b: Body, day = dayStr()): { done: number; planned: number } {
  const wd = (weekday(day) + 6) % 7; const mon = addDays(day, -wd); let done = 0, planned = 0;
  for (let i = 0; i < 7; i++) { const d = addDays(mon, i); if (b.gym[d]) done++; if (!isRest(b, d)) planned++; }
  return { done, planned };
}
/** A simple rotating split so the check-in can suggest what today is for. */
export const SPLIT = ["Push: chest, shoulders, triceps", "Pull: back, biceps", "Legs and core", "Full body, lighter", "Conditioning: intervals or a long walk", "Mobility and stretching"];
export function suggestion(b: Body, today = dayStr()): string {
  if (isRest(b, today)) return "Rest day. Walk, stretch, sleep well.";
  const done = Object.keys(b.gym).filter((d) => d < today).length;
  return SPLIT[done % SPLIT.length];
}
