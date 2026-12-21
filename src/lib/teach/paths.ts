import { CHESS_PATH } from "./chess-path";
import { FRENCH_PATH } from "./french-path";
import { ML_PATH } from "./ml-path";
import { CODELAB_PATH } from "./codelab-path";
import { ROBOTICS_PATH } from "./robotics-path";
import type { Lesson, Path } from "./types";
export const ALL_PATHS: Path[] = [CHESS_PATH, FRENCH_PATH, ML_PATH, ROBOTICS_PATH, CODELAB_PATH];
export const getPath = (id: string) => ALL_PATHS.find((p) => p.id === id);
export function findLesson(id: string): { path: Path; lesson: Lesson } | null {
  for (const p of ALL_PATHS) { const l = p.lessons.find((x) => x.id === id); if (l) return { path: p, lesson: l }; }
  return null;
}
/** A lesson is unlocked when the one before it is done (the first is always open). */
export function isUnlocked(path: Path, idx: number, done: Record<string, unknown>) { return idx === 0 || !!done[path.lessons[idx - 1].id]; }
export function nextLesson(path: Path, done: Record<string, unknown>): Lesson | null { return path.lessons.find((l) => !done[l.id]) ?? null; }
