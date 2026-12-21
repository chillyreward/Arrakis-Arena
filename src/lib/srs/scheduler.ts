/** Generic SM-2 scheduler used by every deck (mistakes, words, positions). Pure functions, no storage. */
export interface SrsState { ef: number; n: number; interval: number; lapses: number; seen: number; due: string }

export const dayStr = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const addDays = (day: string, n: number) => { const d = new Date(day + "T12:00:00"); d.setDate(d.getDate() + n); return dayStr(d); };

export const freshState = (today = dayStr()): SrsState => ({ ef: 2.5, n: 0, interval: 0, lapses: 0, seen: 0, due: today });

/** Grade 0..5. Below 3 the card comes back tomorrow and the streak of successes resets. */
export function schedule(s: SrsState | undefined, grade: number, today = dayStr()): SrsState {
  const g = Math.max(0, Math.min(5, Math.round(grade)));
  const c = s ?? freshState(today);
  let { ef, n, interval, lapses } = c;
  if (g < 3) { n = 0; interval = 1; lapses += 1; }
  else {
    n += 1;
    interval = n === 1 ? 1 : n === 2 ? 3 : Math.max(1, Math.round(interval * ef));
    ef = Math.max(1.3, ef + 0.1 - (5 - g) * (0.08 + (5 - g) * 0.02));
  }
  return { ef, n, interval, lapses, seen: c.seen + 1, due: addDays(today, interval) };
}
export const isDue = (s: { due: string }, today = dayStr()) => s.due <= today;
