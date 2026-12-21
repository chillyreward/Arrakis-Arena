/** School progress on this device: topics learned and projects finished per unit. Included in backups (see LOCAL_KEYS). */
export const SCHOOL_KEY = "arrakis-arena:school:v1";
import type { Grades } from "./grades";
export interface SchoolProgress { topics: Record<string, string[]>; projects: Record<string, string[]>; grades: Grades }
const empty = (): SchoolProgress => ({ topics: {}, projects: {}, grades: {} });
export function loadSchool(): SchoolProgress {
  try { const v = JSON.parse(localStorage.getItem(SCHOOL_KEY) || "null"); return v && typeof v === "object" ? { ...empty(), ...v } : empty(); } catch { return empty(); }
}
export function saveSchool(p: SchoolProgress) { try { localStorage.setItem(SCHOOL_KEY, JSON.stringify(p)); } catch { /* storage full or blocked */ } }
export function toggle(p: SchoolProgress, kind: "topics" | "projects", slug: string, item: string): SchoolProgress {
  const cur = new Set(p[kind][slug] ?? []);
  if (cur.has(item)) cur.delete(item); else cur.add(item);
  return { ...p, [kind]: { ...p[kind], [slug]: [...cur] } };
}
