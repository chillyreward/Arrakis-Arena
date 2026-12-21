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
/**
 * A finer conversion some US graduate schools publish for Kenyan marks (for example the University of Washington's
 * table): it splits the B and C ranges, so a 65 counts more than a 60. Shown beside the plain GPA as an estimate;
 * each university, or WES, makes its own conversion.
 */
export const FINE = [
  { min: 70, letter: "A", points: 4.0 },
  { min: 65, letter: "A-", points: 3.7 },
  { min: 60, letter: "B+", points: 3.5 },
  { min: 50, letter: "B", points: 3.0 },
  { min: 45, letter: "C+", points: 2.5 },
  { min: 40, letter: "C", points: 2.0 },
  { min: 0, letter: "F", points: 0.0 },
] as const;
export const fineBand = (pct: number) => FINE.find((b) => pct >= b.min)!;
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
export interface Summary { units: number; credits: number; mean: number | null; weighted: number | null; gpa: number | null; gpaFine: number | null }
/** Which average decides the class of degree and the target: the plain mean of unit marks, or the credit-weighted mean. */
export type Basis = "mean" | "weighted";

export const actualTerm = (u: Unit, g: Grades): Term => g[u.slug]?.term ?? u.takenIn ?? u.term;
export const yearOf = (t: Term) => (t.startsWith("y") ? Number(t[1]) : null);
const valid = (s: unknown): s is number => typeof s === "number" && Number.isFinite(s) && s >= 0 && s <= 100;

/** Simple mean (how a progressive mean is usually reported), credit-weighted mean, and 4.0-scale GPA weighted by credits. */
export function summarise(units: Unit[], g: Grades): Summary {
  const scored = units.filter((u) => u.credits && valid(g[u.slug]?.score));
  if (!scored.length) return { units: 0, credits: 0, mean: null, weighted: null, gpa: null, gpaFine: null };
  const credits = scored.reduce((t, u) => t + u.credits!, 0);
  const mean = scored.reduce((t, u) => t + g[u.slug].score!, 0) / scored.length;
  const weighted = scored.reduce((t, u) => t + g[u.slug].score! * u.credits!, 0) / credits;
  const gpa = scored.reduce((t, u) => t + band(g[u.slug].score!).points * u.credits!, 0) / credits;
  const gpaFine = scored.reduce((t, u) => t + fineBand(g[u.slug].score!).points * u.credits!, 0) / credits;
  return { units: scored.length, credits, mean, weighted, gpa, gpaFine };
}
export const unitsInTerm = (all: Unit[], g: Grades, t: Term) => all.filter((u) => u.credits && actualTerm(u, g) === t);
export const unitsInYear = (all: Unit[], g: Grades, y: number) => all.filter((u) => u.credits && yearOf(actualTerm(u, g)) === y);

/**
 * The average needed on every unit still without a mark to finish exactly on `target`, by the chosen basis.
 * Plain mean: (sum of marks + x × units left) / all units = target.
 * Credit-weighted: (Σ mark × credits + x × credits left) / all credits = target.
 * Null when every unit has a mark.
 */
export function neededForTarget(all: Unit[], g: Grades, target: number, basis: Basis = "mean"): number | null {
  const degree = all.filter((u) => u.credits && u.term !== "track");
  const done = degree.filter((u) => valid(g[u.slug]?.score)), left = degree.filter((u) => !valid(g[u.slug]?.score));
  if (!left.length) return null;
  const w = (u: Unit) => (basis === "weighted" ? u.credits! : 1);
  const total = degree.reduce((t, u) => t + w(u), 0), have = done.reduce((t, u) => t + g[u.slug].score! * w(u), 0), rest = left.reduce((t, u) => t + w(u), 0);
  return (target * total - have) / rest;
}
