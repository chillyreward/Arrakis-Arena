import { rng } from "../lab/rng";
/** FNV-1a hash of a string, so a question always shuffles the same way (stable across re-renders and sessions). */
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** A deterministic permutation of 0..n-1 seeded by the question text. Fisher-Yates. */
export function quizOrder(question: string, n: number): number[] {
  const r = rng(hash(question)), idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx;
}
