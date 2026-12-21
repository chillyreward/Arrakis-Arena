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
