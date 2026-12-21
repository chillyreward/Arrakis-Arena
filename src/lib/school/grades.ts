import type { Term, Unit } from "./types";

/**
 * Grades: a percentage per unit, the semester you actually took it in (it can differ from the timetable),
 * and the summaries a transcript needs. Bands follow the usual Kenyan university scale; check the CUEA
 * handbook and edit BANDS if yours differs.
 */
export const BANDS = [
  { min: 70, letter: "A", points: 4.0 },
  { min: 60, letter: "B", points: 3.0 },
  { min: 50, letter: "C", points: 2.0 },
  { min: 40, letter: "D", points: 1.0 },
  { min: 0, letter: "E", points: 0.0 },
] as const;
export const band = (pct: number) => BANDS.find((b) => pct >= b.min)!;
export const CLASSES = [
  { min: 70, name: "First Class Honours" },
  { min: 60, name: "Second Class Honours, Upper Division" },
  { min: 50, name: "Second Class Honours, Lower Division" },
  { min: 40, name: "Pass" },
  { min: 0, name: "Fail" },
];
export const classFor = (pct: number) => CLASSES.find((c) => pct >= c.min)!.name;

export interface GradeEntry { score?: number; term?: Term }
export type Grades = Record<string, GradeEntry>;
export interface Summary { units: number; credits: number; mean: number | null; weighted: number | null; gpa: number | null }

export const actualTerm = (u: Unit, g: Grades): Term => g[u.slug]?.term ?? u.term;
export const yearOf = (t: Term) => (t.startsWith("y") ? Number(t[1]) : null);
const valid = (s: unknown): s is number => typeof s === "number" && Number.isFinite(s) && s >= 0 && s <= 100;

/** Simple mean (how a progressive mean is usually reported), credit-weighted mean, and 4.0-scale GPA weighted by credits. */
export function summarise(units: Unit[], g: Grades): Summary {
  const scored = units.filter((u) => u.credits && valid(g[u.slug]?.score));
  if (!scored.length) return { units: 0, credits: 0, mean: null, weighted: null, gpa: null };
  const credits = scored.reduce((t, u) => t + u.credits!, 0);
  const mean = scored.reduce((t, u) => t + g[u.slug].score!, 0) / scored.length;
  const weighted = scored.reduce((t, u) => t + g[u.slug].score! * u.credits!, 0) / credits;
  const gpa = scored.reduce((t, u) => t + band(g[u.slug].score!).points * u.credits!, 0) / credits;
  return { units: scored.length, credits, mean, weighted, gpa };
}
export const unitsInTerm = (all: Unit[], g: Grades, t: Term) => all.filter((u) => u.credits && actualTerm(u, g) === t);
export const unitsInYear = (all: Unit[], g: Grades, y: number) => all.filter((u) => u.credits && yearOf(actualTerm(u, g)) === y);

/** The average needed on the remaining (unscored) units to finish with `target` as the simple mean. Null if no units remain. */
export function neededForTarget(all: Unit[], g: Grades, target: number): number | null {
  const degree = all.filter((u) => u.credits && u.term !== "track");
  const done = degree.filter((u) => valid(g[u.slug]?.score));
  const left = degree.length - done.length;
  if (!left) return null;
  const sum = done.reduce((t, u) => t + g[u.slug].score!, 0);
  return (target * degree.length - sum) / left;
}
