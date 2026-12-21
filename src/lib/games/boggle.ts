import type { Trie } from "./words";
/**
 * Word grid ("Boggle"-style) rules. Dice are Arena's own: each face drawn from English letter frequencies,
 * with Qu on one face as in the classic game, so boards are playable but not a copy of any commercial set.
 */
const FREQ = "eeeeeeeeeeeetttttttttaaaaaaaaooooooooiiiiiiinnnnnnnsssssshhhhhhrrrrrrddddllllcccuuummmwwffggyyppbbvk";
export type Grid = string[]; // n*n faces, "qu" allowed
export function roll(n: number, rand: () => number): Grid {
  const g: Grid = [];
  for (let i = 0; i < n * n; i++) g.push(rand() < 0.012 ? "qu" : FREQ[Math.floor(rand() * FREQ.length)]);
  // at least four vowels so a board is never dead
  const vowels = (x: string) => "aeiou".includes(x[0]);
  for (let i = 0; g.filter(vowels).length < Math.max(4, Math.round(n * n * 0.3)) && i < 200; i++) g[Math.floor(rand() * g.length)] = "aeiou"[Math.floor(rand() * 5)];
  return g;
}
export const neighbours = (i: number, n: number) => {
  const r = Math.floor(i / n), c = i % n, o: number[] = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const rr = r + dr, cc = c + dc; if ((dr || dc) && rr >= 0 && cc >= 0 && rr < n && cc < n) o.push(rr * n + cc); }
  return o;
};
/** Every dictionary word of at least `min` letters that can be traced on the grid. */
export function solve(g: Grid, n: number, trie: Trie, min = 3): Set<string> {
  const found = new Set<string>();
  const used = new Array(g.length).fill(false);
  const dfs = (i: number, node: Trie, word: string) => {
    let nd: Trie | undefined = node;
    for (const ch of g[i]) { nd = nd?.kids.get(ch); if (!nd) return; }
    const w = word + g[i];
    if (nd!.end && w.length >= min) found.add(w);
    used[i] = true;
    for (const j of neighbours(i, n)) if (!used[j]) dfs(j, nd!, w);
    used[i] = false;
  };
  for (let i = 0; i < g.length; i++) dfs(i, trie, "");
  return found;
}
/** Can `word` be traced? Returns the cell path, or null. */
export function trace(g: Grid, n: number, word: string): number[] | null {
  const go = (i: number, rest: string, path: number[]): number[] | null => {
    if (!rest.startsWith(g[i])) return null;
    const r = rest.slice(g[i].length), p = [...path, i];
    if (!r) return p;
    for (const j of neighbours(i, n)) if (!p.includes(j)) { const x = go(j, r, p); if (x) return x; }
    return null;
  };
  for (let i = 0; i < g.length; i++) { const x = go(i, word, []); if (x) return x; }
  return null;
}
/** Standard scoring by length: 3 or 4 letters 1, 5 → 2, 6 → 3, 7 → 5, 8 or more → 11. */
export const points = (w: string) => (w.length <= 4 ? 1 : w.length === 5 ? 2 : w.length === 6 ? 3 : w.length === 7 ? 5 : 11);
