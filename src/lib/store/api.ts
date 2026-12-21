import { db } from "./db";
import { dayStr, freshState, schedule, isDue } from "../srs/scheduler";

export async function logActivity(kind: string, label: string) {
  await db().activity.add({ date: dayStr(), kind, label, at: Date.now() });
}
export async function completeLesson(id: string, mistakes: number) {
  const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
  const prev = await db().progress.get(id);
  await db().progress.put({ id, done: true, stars: Math.max(stars, prev?.stars ?? 0), mistakes, at: dayStr() });
  return stars;
}
export async function doneLessons(): Promise<Record<string, { stars: number }>> {
  const rows = await db().progress.toArray();
  return Object.fromEntries(rows.filter((r) => r.done).map((r) => [r.id, { stars: r.stars }]));
}

/** Add a card to the mistakes deck. Seeing it again later is the whole point. */
export async function addMistake(id: string, deck: string, payload: unknown, gradeOnAdd = 1) {
  const ex = await db().cards.get(id);
  const s = schedule(ex, gradeOnAdd);
  await db().cards.put({ id, deck, payload, ...s });
}
export async function dueCards(deck?: string) {
  const all = deck ? await db().cards.where("deck").equals(deck).toArray() : await db().cards.toArray();
  return all.filter((c) => isDue(c)).sort((a, b) => a.due.localeCompare(b.due));
}
export async function gradeCard(id: string, grade: number) {
  const c = await db().cards.get(id);
  if (!c) return;
  await db().cards.put({ ...c, ...schedule(c, grade) });
}
export { freshState };

/** Steps of a finished lesson worth recalling later: up to `max`, spread across the lesson. */
export function recallSteps(steps: { kind: string }[], max = 6): number[] {
  const idx = steps.map((s, i) => (s.kind === "read" ? -1 : i)).filter((i) => i >= 0);
  if (idx.length <= max) return idx;
  return Array.from({ length: max }, (_, k) => idx[Math.round((k * (idx.length - 1)) / (max - 1))]);
}
/**
 * Never Forget: when a lesson is finished, a few of its questions join the recall deck, due tomorrow, then at
 * growing intervals (1, 3, 8, 20 days…). Cards already in the deck keep their schedule.
 */
export async function enqueueRecall(lessonId: string, steps: { kind: string }[]) {
  for (const i of recallSteps(steps)) {
    const id = `recall:${lessonId}:${i}`;
    if (await db().cards.get(id)) continue;
    await db().cards.put({ id, deck: "steps", payload: { lessonId, idx: i }, ...schedule(undefined, 4) });
  }
}
/** Add a mnemonic to the recall deck, due now. */
export async function addMnemonic(id: string) {
  const key = `mnemonic:${id}`;
  if (await db().cards.get(key)) return false;
  await db().cards.put({ id: key, deck: "mnemonics", payload: { id }, ...freshState() });
  return true;
}
