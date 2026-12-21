import { walk, type Trie } from "./words";
/**
 * Crossword-tile game rules (the Scrabble rules): 15 × 15 board with premium squares, 100 tiles, racks of seven,
 * and a move generator for the computer opponent (the Appel-Jacobson anchor method over a trie).
 */
export const N = 15, CENTER = 7;
export type Premium = "TW" | "DW" | "TL" | "DL" | null;
const P = new Map<string, Premium>();
const put = (t: Premium, cells: [number, number][]) => cells.forEach(([r, c]) => P.set(`${r},${c}`, t));
put("TW", [[0, 0], [0, 7], [0, 14], [7, 0], [7, 14], [14, 0], [14, 7], [14, 14]]);
put("DW", [...[1, 2, 3, 4, 10, 11, 12, 13].flatMap((i) => [[i, i], [i, 14 - i]] as [number, number][]), [7, 7]]);
put("TL", [[1, 5], [1, 9], [5, 1], [5, 5], [5, 9], [5, 13], [9, 1], [9, 5], [9, 9], [9, 13], [13, 5], [13, 9]]);
put("DL", [[0, 3], [0, 11], [2, 6], [2, 8], [3, 0], [3, 7], [3, 14], [6, 2], [6, 6], [6, 8], [6, 12], [7, 3], [7, 11], [8, 2], [8, 6], [8, 8], [8, 12], [11, 0], [11, 7], [11, 14], [12, 6], [12, 8], [14, 3], [14, 11]]);
export const premium = (r: number, c: number): Premium => P.get(`${r},${c}`) ?? null;
export const VALUE: Record<string, number> = { a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10, "?": 0 };
const COUNT: Record<string, number> = { a: 9, b: 2, c: 2, d: 4, e: 12, f: 2, g: 3, h: 2, i: 9, j: 1, k: 1, l: 4, m: 2, n: 6, o: 8, p: 2, q: 1, r: 6, s: 4, t: 6, u: 4, v: 2, w: 2, x: 1, y: 2, z: 1, "?": 2 };
export function newBag(rand: () => number): string[] {
  const b = Object.entries(COUNT).flatMap(([l, n]) => Array(n).fill(l));
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
export interface Cell { ch: string; blank: boolean }
export type Board = (Cell | null)[][];
export const emptyBoard = (): Board => Array.from({ length: N }, () => Array(N).fill(null));
export interface Place { r: number; c: number; ch: string; blank: boolean }
export interface Word { word: string; cells: [number, number][]; score: number }
export interface Result { ok: true; words: Word[]; score: number; bingo: boolean } 
export interface Fail { ok: false; error: string }

const inB = (r: number, c: number) => r >= 0 && c >= 0 && r < N && c < N;
export const isEmpty = (b: Board) => b.every((row) => row.every((x) => !x));

/** Checks a move against the rules and the dictionary, and scores it. */
export function evaluate(b: Board, places: Place[], dict: Set<string>): Result | Fail {
  if (!places.length) return { ok: false, error: "Place at least one tile." };
  const at = new Map(places.map((p) => [`${p.r},${p.c}`, p]));
  if (at.size !== places.length) return { ok: false, error: "Two tiles on one square." };
  for (const p of places) if (!inB(p.r, p.c) || b[p.r][p.c]) return { ok: false, error: "That square is taken." };
  const rows = new Set(places.map((p) => p.r)), cols = new Set(places.map((p) => p.c));
  if (rows.size > 1 && cols.size > 1) return { ok: false, error: "Tiles must be in one row or one column." };
  const get = (r: number, c: number): Cell | null => { const p = at.get(`${r},${c}`); return p ? { ch: p.ch, blank: p.blank } : inB(r, c) ? b[r][c] : null; };
  const first = isEmpty(b);
  if (first && !at.has(`${CENTER},${CENTER}`)) return { ok: false, error: "The first word must cover the centre star." };
  // direction: along the line of tiles; for a single tile, whichever way makes a word
  let horiz = rows.size === 1 && (places.length > 1 || !!get(places[0].r, places[0].c - 1) || !!get(places[0].r, places[0].c + 1));
  if (places.length === 1 && !horiz && !get(places[0].r - 1, places[0].c) && !get(places[0].r + 1, places[0].c)) horiz = true;
  const dr = horiz ? 0 : 1, dc = horiz ? 1 : 0;
  const s = places.reduce((a, p) => (horiz ? (p.c < a.c ? p : a) : p.r < a.r ? p : a));
  const e = places.reduce((a, p) => (horiz ? (p.c > a.c ? p : a) : p.r > a.r ? p : a));
  for (let r = s.r, c = s.c; r <= e.r && c <= e.c; r += dr, c += dc) if (!get(r, c)) return { ok: false, error: "Tiles must form one unbroken line." };
  const wordAt = (r0: number, c0: number, vr: number, vc: number): [number, number][] => {
    let r = r0, c = c0;
    while (get(r - vr, c - vc)) { r -= vr; c -= vc; }
    const cells: [number, number][] = [];
    while (get(r, c)) { cells.push([r, c]); r += vr; c += vc; }
    return cells;
  };
  const score = (cells: [number, number][]) => {
    let sum = 0, mult = 1;
    for (const [r, c] of cells) {
      const cell = get(r, c)!, v = cell.blank ? 0 : VALUE[cell.ch], fresh = at.has(`${r},${c}`), pm = fresh ? premium(r, c) : null;
      sum += v * (pm === "DL" ? 2 : pm === "TL" ? 3 : 1);
      if (pm === "DW") mult *= 2; else if (pm === "TW") mult *= 3;
    }
    return sum * mult;
  };
  const words: Word[] = [];
  const main = wordAt(s.r, s.c, dr, dc);
  if (main.length >= 2) words.push({ word: main.map(([r, c]) => get(r, c)!.ch).join(""), cells: main, score: 0 });
  for (const p of places) { const cross = wordAt(p.r, p.c, dc, dr); if (cross.length >= 2) words.push({ word: cross.map(([r, c]) => get(r, c)!.ch).join(""), cells: cross, score: 0 }); }
  if (!words.length) return { ok: false, error: first ? "The first word needs at least two letters." : "A single letter is not a word." };
  if (!first) {
    const touches = words.some((w) => w.cells.some(([r, c]) => !at.has(`${r},${c}`)));
    if (!touches) return { ok: false, error: "Your word must connect to a word already on the board." };
  }
  for (const w of words) if (!dict.has(w.word)) return { ok: false, error: `"${w.word.toUpperCase()}" is not in Arena's dictionary.` };
  for (const w of words) w.score = score(w.cells);
  const bingo = places.length === 7;
  return { ok: true, words, score: words.reduce((t, w) => t + w.score, 0) + (bingo ? 50 : 0), bingo };
}

export interface Move { places: Place[]; score: number; words: Word[] }
const ALPHA = "abcdefghijklmnopqrstuvwxyz";
/** Every legal move for a rack. Generates on rows, then on the transposed board for columns. */
export function generate(b: Board, rack: string[], trie: Trie, dict: Set<string>): Move[] {
  const out = new Map<string, Move>();
  const first = isEmpty(b);
  for (const across of [true, false]) {
    const get = (r: number, c: number) => (across ? b[r]?.[c] : b[c]?.[r]) ?? null; // r = line, c = position along it
    for (let line = 0; line < N; line++) {
      // cross-checks: letters allowed at each empty square given its perpendicular neighbours
      const cross: (Set<string> | null)[] = [];
      const anchor: boolean[] = [];
      for (let c = 0; c < N; c++) {
        if (get(line, c)) { cross.push(null); anchor.push(false); continue; }
        let up = "", down = "";
        for (let k = line - 1; k >= 0 && get(k, c); k--) up = get(k, c)!.ch + up;
        for (let k = line + 1; k < N && get(k, c); k++) down += get(k, c)!.ch;
        cross.push(up || down ? new Set([...ALPHA].filter((l) => dict.has(up + l + down))) : null);
        anchor.push(first ? line === CENTER && c === CENTER : !!(up || down || get(line, c - 1) || get(line, c + 1)));
      }
      const record = (placed: [number, string, boolean][]) => {
        if (!placed.length) return;
        const places = placed.map(([c, ch, blank]) => (across ? { r: line, c, ch, blank } : { r: c, c: line, ch, blank }));
        const key = places.map((p) => `${p.r},${p.c},${p.ch},${p.blank}`).sort().join("|");
        if (out.has(key)) return;
        const res = evaluate(b, places, dict);
        if (res.ok) out.set(key, { places, score: res.score, words: res.words });
      };
      const rk = [...rack];
      const extendRight = (node: Trie, c: number, placed: [number, string, boolean][], anchorC: number) => {
        if (c >= N || !get(line, c)) { if (node.end && c > anchorC && placed.some(([pc]) => pc >= anchorC)) record(placed); }
        if (c >= N) return;
        const cell = get(line, c);
        if (cell) { const k = node.kids.get(cell.ch); if (k) extendRight(k, c + 1, placed, anchorC); return; }
        for (const [l, kid] of node.kids) {
          if (cross[c] && !cross[c]!.has(l)) continue;
          for (const tile of [l, "?"]) {
            const i = rk.indexOf(tile); if (i < 0) continue;
            rk.splice(i, 1); placed.push([c, l, tile === "?"]);
            extendRight(kid, c + 1, placed, anchorC);
            placed.pop(); rk.splice(i, 0, tile);
            if (tile === l) break; // prefer a real tile; try the blank only if the letter is missing
          }
        }
      };
      const leftPart = (node: Trie, limit: number, anchorC: number, placed: [number, string, boolean][]) => {
        extendRight(node, anchorC, placed, anchorC);
        if (limit <= 0) return;
        for (const [l, kid] of node.kids) {
          for (const tile of [l, "?"]) {
            const i = rk.indexOf(tile); if (i < 0) continue;
            rk.splice(i, 1);
            // the left part is placed to the left of the anchor; shift earlier tiles one square left
            const shifted: [number, string, boolean][] = [...placed.map(([pc, ch, bl]) => [pc - 1, ch, bl] as [number, string, boolean]), [anchorC - 1, l, tile === "?"]];
            leftPart(kid, limit - 1, anchorC, shifted);
            rk.splice(i, 0, tile);
            if (tile === l) break;
          }
        }
      };
      for (let c = 0; c < N; c++) {
        if (!anchor[c]) continue;
        if (c > 0 && get(line, c - 1)) {
          let k = c - 1, prefix = "";
          while (k >= 0 && get(line, k)) { prefix = get(line, k)!.ch + prefix; k--; }
          const node = walk(trie, prefix); if (node) extendRight(node, c, [], c);
        } else {
          let limit = 0;
          for (let k = c - 1; k >= 0 && !get(line, k) && !anchor[k]; k--) limit++;
          leftPart(trie, limit, c, []);
        }
      }
    }
  }
  return [...out.values()];
}
/** A rough value of the tiles you keep: used by stronger opponents to avoid wrecking their next rack. */
export function leaveValue(rack: string[]): number {
  let v = 0;
  const vowels = rack.filter((l) => "aeiou".includes(l)).length, cons = rack.filter((l) => l !== "?" && !"aeiou".includes(l)).length;
  v -= Math.abs(vowels - cons) * 1.5;
  for (const l of rack) { if (l === "?") v += 8; else if (l === "s") v += 4; else if ("qvjxz".includes(l)) v -= 3; }
  const seen = new Set<string>(); for (const l of rack) { if (seen.has(l)) v -= 2.5; seen.add(l); }
  return v;
}
export const rackAfter = (rack: string[], places: Place[]) => { const r = [...rack]; for (const p of places) { const i = r.indexOf(p.blank ? "?" : p.ch); if (i >= 0) r.splice(i, 1); } return r; };
export const applyMove = (b: Board, places: Place[]): Board => { const n = b.map((row) => [...row]); for (const p of places) n[p.r][p.c] = { ch: p.ch, blank: p.blank }; return n; };
