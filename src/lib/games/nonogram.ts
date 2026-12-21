/** Nonograms: clue extraction, an exact line solver (dynamic programming), and a generator that keeps only puzzles
 * the line solver finishes, so every puzzle has one solution reachable by pure deduction (no guessing). */
export type Cell = 0 | 1 | -1; // -1 unknown, 0 empty, 1 filled
export const clues = (line: number[]): number[] => { const out: number[] = []; let run = 0; for (const v of line) { if (v === 1) run++; else if (run) { out.push(run); run = 0; } } if (run) out.push(run); return out; };

/** For one line, which cells are forced given the clue and what is known. Returns null if the line is contradictory. */
export function solveLine(clue: number[], known: Cell[]): Cell[] | null {
  const n = known.length, k = clue.length;
  // can[i][j]: cells i.. can be completed using clues j..
  const memo = new Map<number, boolean>();
  const canFill = (i: number, j: number): boolean => {
    const key = i * 64 + j; const m = memo.get(key); if (m !== undefined) return m;
    let r = false;
    if (j === k) { r = true; for (let x = i; x < n; x++) if (known[x] === 1) { r = false; break; } }
    else if (i < n) {
      if (known[i] !== 1 && canFill(i + 1, j)) r = true; // leave i empty
      const len = clue[j];
      if (!r && i + len <= n) {
        let ok = true; for (let x = i; x < i + len; x++) if (known[x] === 0) { ok = false; break; }
        if (ok && i + len < n && known[i + len] === 1) ok = false;
        if (ok) r = canFill(Math.min(n, i + len + 1), j + 1) && (i + len === n ? j + 1 === k || canFill(n, j + 1) : true);
      }
    }
    memo.set(key, r); return r;
  };
  if (!canFill(0, 0)) return null;
  const canFilled = new Array(n).fill(false), canEmpty = new Array(n).fill(false);
  const seen = new Set<number>();
  const mark = (i: number, j: number) => {
    const key = i * 64 + j; if (seen.has(key) || !canFill(i, j)) return; seen.add(key);
    if (j === k) { for (let x = i; x < n; x++) canEmpty[x] = true; return; }
    if (i >= n) return;
    if (known[i] !== 1 && canFill(i + 1, j)) { canEmpty[i] = true; mark(i + 1, j); }
    const len = clue[j];
    if (i + len <= n) {
      let ok = true; for (let x = i; x < i + len; x++) if (known[x] === 0) { ok = false; break; }
      if (ok && i + len < n && known[i + len] === 1) ok = false;
      if (ok) { const nx = Math.min(n, i + len + 1); if (canFill(nx, j + 1) && (i + len < n || j + 1 === k)) { for (let x = i; x < i + len; x++) canFilled[x] = true; if (i + len < n) canEmpty[i + len] = true; mark(nx, j + 1); } }
    }
  };
  mark(0, 0);
  return known.map((v, i) => (canFilled[i] && !canEmpty[i] ? 1 : canEmpty[i] && !canFilled[i] ? 0 : v === -1 ? -1 : v)) as Cell[];
}

/** Runs line deduction to a fixed point. Returns the grid (unknowns left as -1) or null on contradiction. */
export function deduce(rows: number[][], cols: number[][]): Cell[][] | null {
  const h = rows.length, w = cols.length;
  const g: Cell[][] = Array.from({ length: h }, () => new Array(w).fill(-1));
  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 0; r < h; r++) { const s = solveLine(rows[r], g[r]); if (!s) return null; for (let c = 0; c < w; c++) if (s[c] !== g[r][c]) { g[r][c] = s[c]; changed = true; } }
    for (let c = 0; c < w; c++) { const s = solveLine(cols[c], g.map((row) => row[c])); if (!s) return null; for (let r = 0; r < h; r++) if (s[r] !== g[r][c]) { g[r][c] = s[r]; changed = true; } }
  }
  return g;
}
export interface Puzzle { w: number; h: number; sol: number[][]; rows: number[][]; cols: number[][] }
/** Random images, smoothed a little so they look like shapes rather than noise, kept only when uniquely line-solvable. */
export function generate(w: number, h: number, rand: () => number, density = 0.58, tries = 400): Puzzle {
  for (let t = 0; t < tries; t++) {
    let sol = Array.from({ length: h }, () => Array.from({ length: w }, () => (rand() < density ? 1 : 0)));
    // one pass of a majority filter for blobby, picture-like shapes
    sol = sol.map((row, r) => row.map((v, c) => { let s = 0, n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const x = sol[r + dr]?.[c + dc]; if (x !== undefined) { s += x; n++; } } return s * 2 > n ? 1 : s * 2 < n ? 0 : v; }));
    if (sol.every((row) => row.every((v) => v === 0))) continue;
    const rows = sol.map(clues), cols = Array.from({ length: w }, (_, c) => clues(sol.map((row) => row[c])));
    const d = deduce(rows, cols);
    if (d && d.every((row, r) => row.every((v, c) => v === sol[r][c]))) return { w, h, sol, rows, cols };
  }
  throw new Error("no line-solvable puzzle found");
}
