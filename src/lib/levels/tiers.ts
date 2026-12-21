/**
 * Arena's five difficulty tiers, named for the people of Dune, the way some games name theirs instead of "easy" and "hard".
 * Every game, Path lesson and School project uses the same ladder, so "Fedaykin" always means the same kind of challenge.
 */
export type TierId = "pyon" | "fremen" | "fedaykin" | "sardaukar" | "kwisatz";
export interface Tier { id: TierId; name: string; plain: string; motto: string }
export const TIERS: Tier[] = [
  { id: "pyon", name: "Pyon", plain: "Easy", motto: "Village life. Hints are on, mistakes are free, nothing bites." },
  { id: "fremen", name: "Fremen", plain: "Normal", motto: "The open desert. Fair rules, and it will not wait for you." },
  { id: "fedaykin", name: "Fedaykin", plain: "Hard", motto: "Death commandos. You need real technique, not luck." },
  { id: "sardaukar", name: "Sardaukar", plain: "Very hard", motto: "The Emperor's terror troops. Fewer aids, little mercy." },
  { id: "kwisatz", name: "Kwisatz Haderach", plain: "Extreme", motto: "Everything at full strength. Most attempts end in the sand." },
];
export const tierIndex = (id: TierId) => TIERS.findIndex((t) => t.id === id);
export const tierById = (id: TierId) => TIERS[tierIndex(id)];
/** Where a lesson sits on the ladder, by its position in a Path: the first fifth is Pyon, the last fifth Kwisatz Haderach. */
export const tierForPosition = (i: number, n: number): Tier => TIERS[Math.min(4, Math.floor((i * 5) / Math.max(1, n)))];
