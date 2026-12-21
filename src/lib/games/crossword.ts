/** Freeform crossword builder: places words one by one where they cross existing letters and touch nothing else. */
export interface Entry { word: string; clue: string; r: number; c: number; across: boolean; num: number }
export interface Cross { size: number; grid: (string | null)[][]; entries: Entry[] }
export function build(bank: [string, string][], size: number, want: number, rand: () => number, tries = 30): Cross {
  let best: Cross | null = null;
  for (let t = 0; t < tries; t++) {
    const pool = bank.filter(([w]) => w.length <= size).map((x) => [...x] as [string, string]);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const grid: (string | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
    const placed: Omit<Entry, "num">[] = [];
    const get = (r: number, c: number) => (r < 0 || c < 0 || r >= size || c >= size ? null : grid[r][c]);
    const fits = (w: string, r: number, c: number, across: boolean): number => {
      const dr = across ? 0 : 1, dc = across ? 1 : 0;
      const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
      if (r < 0 || c < 0 || er >= size || ec >= size) return -1;
      if (get(r - dr, c - dc) || get(er + dr, ec + dc)) return -1;
      let crosses = 0;
      for (let i = 0; i < w.length; i++) {
        const rr = r + dr * i, cc = c + dc * i, g = grid[rr][cc];
        if (g) { if (g !== w[i]) return -1; crosses++; continue; }
        // a new letter must not sit beside another letter sideways
        if (get(rr + dc, cc + dr) || get(rr - dc, cc - dr)) return -1;
      }
      return crosses === w.length ? -1 : crosses;
    };
    const put = (w: string, clue: string, r: number, c: number, across: boolean) => { for (let i = 0; i < w.length; i++) grid[r + (across ? 0 : i)][c + (across ? i : 0)] = w[i]; placed.push({ word: w, clue, r, c, across }); };
    const first = pool.sort((a, b) => b[0].length - a[0].length).splice(Math.floor(rand() * 6), 1)[0];
    put(first[0], first[1], Math.floor(size / 2), Math.floor((size - first[0].length) / 2), true);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    for (const [w, clue] of pool) {
      if (placed.length >= want) break;
      if (placed.some((p) => p.word === w)) continue;
      let bestSpot: [number, number, boolean, number] | null = null;
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
        const g = grid[r][c]; if (!g) continue;
        for (let i = 0; i < w.length; i++) if (w[i] === g) for (const across of [true, false]) {
          const sr = across ? r : r - i, sc = across ? c - i : c;
          const k = fits(w, sr, sc, across); if (k > 0 && (!bestSpot || k > bestSpot[3] || (k === bestSpot[3] && rand() < 0.3))) bestSpot = [sr, sc, across, k];
        }
      }
      if (bestSpot) put(w, clue, bestSpot[0], bestSpot[1], bestSpot[2]);
    }
    const starts = [...new Set(placed.map((p) => p.r * size + p.c))].sort((a, b) => a - b);
    const entries = placed.map((p) => ({ ...p, num: starts.indexOf(p.r * size + p.c) + 1 })).sort((a, b) => a.num - b.num);
    const cw = { size, grid, entries };
    if (!best || entries.length > best.entries.length) best = cw;
    if (entries.length >= want) break;
  }
  return best!;
}
