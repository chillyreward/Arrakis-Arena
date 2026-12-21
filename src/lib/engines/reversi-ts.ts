/**
 * The TypeScript twin of engines/reversi.cpp. Same algorithm line for line (bitboards held in BigInt), kept as the
 * fallback when WebAssembly or Web Workers are unavailable, and as the oracle the WebAssembly build is tested against.
 * It is slow (BigInt), so the app caps its depth.
 */
const M = (1n << 64n) - 1n;
const u = (x: bigint) => x & M;
const NOT_A = 0xfefefefefefefefen, NOT_H = 0x7f7f7f7f7f7f7f7fn;
const CORNERS = 0x8100000000000081n, X_SQ = 0x0042000000004200n, C_SQ = 0x4081000000008142n, EDGES = 0xff818181818181ffn;
export const shift = (b: bigint, d: number): bigint => {
  switch (d) {
    case 0: return b >> 8n;
    case 1: return u(b << 8n);
    case 2: return u(b << 1n) & NOT_A;
    case 3: return (b >> 1n) & NOT_H;
    case 4: return (b >> 7n) & NOT_A;
    case 5: return (b >> 9n) & NOT_H;
    case 6: return u(b << 9n) & NOT_A;
    default: return u(b << 7n) & NOT_H;
  }
};
export const pop = (b: bigint): number => { let n = 0; while (b) { b &= b - 1n; n++; } return n; };
const ctz = (b: bigint): number => { let n = 0; while (!(b & 1n)) { b >>= 1n; n++; } return n; };
export function moves(P: bigint, O: bigint): bigint {
  const empty = u(~(P | O)); let m = 0n;
  for (let d = 0; d < 8; d++) {
    let x = shift(P, d) & O;
    for (let i = 0; i < 5; i++) x |= shift(x, d) & O;
    m |= shift(x, d) & empty;
  }
  return m;
}
export function flips(P: bigint, O: bigint, mv: bigint): bigint {
  let f = 0n;
  for (let d = 0; d < 8; d++) {
    let line = 0n, x = shift(mv, d);
    while (x & O) { line |= x; x = shift(x, d); }
    if (x & P) f |= line;
  }
  return f;
}
const evaluate = (P: bigint, O: bigint) => {
  let s = 25 * (pop(P & CORNERS) - pop(O & CORNERS));
  s -= 8 * (pop(P & X_SQ) - pop(O & X_SQ));
  s -= 3 * (pop(P & C_SQ) - pop(O & C_SQ));
  s += 2 * (pop(P & EDGES) - pop(O & EDGES));
  s += 5 * (pop(moves(P, O)) - pop(moves(O, P)));
  return s;
};
const lowbit = (b: bigint) => b & (u(~b) + 1n & M);
function order(P: bigint, O: bigint, mm: bigint): bigint[] {
  const key: number[] = [], mv: bigint[] = [];
  while (mm && mv.length < 32) {
    const b = lowbit(mm); mm ^= b;
    const f = flips(P, O, b);
    const k = (b & CORNERS ? -1000 : 0) + pop(moves(O & ~f & M, P | f | b));
    let i = mv.length; key.push(0); mv.push(0n);
    while (i > 0 && key[i - 1] > k) { key[i] = key[i - 1]; mv[i] = mv[i - 1]; i--; }
    key[i] = k; mv[i] = b;
  }
  return mv;
}
const INF = 1000000;
interface Ctx { nodes: number; limit: number; stop: boolean }
function search(c: Ctx, P: bigint, O: bigint, depth: number, alpha: number, beta: number, passed: boolean): number {
  if (c.stop) return 0;
  if (++c.nodes > c.limit) { c.stop = true; return 0; }
  const mm = moves(P, O);
  if (!mm) {
    if (passed || !moves(O, P)) return 100 * (pop(P) - pop(O));
    return -search(c, O, P, depth, -beta, -alpha, true);
  }
  if (depth <= 0) return evaluate(P, O);
  const list = order(P, O, mm);
  let best = -INF;
  for (const mv of list) {
    const f = flips(P, O, mv);
    const v = -search(c, O & ~f & M, P | f | mv, depth - 1, -beta, -alpha, false);
    if (c.stop) return 0;
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}
export function perft(P: bigint, O: bigint, depth: number, passed = false): number {
  if (depth === 0) return 1;
  let mm = moves(P, O);
  if (!mm) { if (passed || !moves(O, P)) return 1; return perft(O, P, depth - 1, true); }
  let total = 0;
  while (mm) { const b = lowbit(mm); mm ^= b; const f = flips(P, O, b); total += perft(O & ~f & M, P | f | b, depth - 1, false); }
  return total;
}
/** Best square 0..63 for the owner of P, or -1 when there is no move. Mirrors best_move() in reversi.cpp. */
export function bestMove(P: bigint, O: bigint, depth: number, emptiesExact: number, nodeLimit: number): number {
  const mm = moves(P, O);
  if (!mm) return -1;
  const list = order(P, O, mm);
  const empties = 64 - pop(P | O);
  const maxd = empties <= emptiesExact ? empties : depth;
  let bestSq = ctz(list[0]);
  const c: Ctx = { nodes: 0, limit: nodeLimit, stop: false };
  for (let d = 1; d <= maxd; d++) {
    let alpha = -INF, local = -1, localScore = -INF;
    for (let i = 0; i < list.length; i++) {
      const f = flips(P, O, list[i]);
      const v = -search(c, O & ~f & M, P | f | list[i], d - 1, -INF, -alpha, false);
      if (c.stop) break;
      if (v > localScore) { localScore = v; local = i; }
      if (v > alpha) alpha = v;
    }
    if (c.stop) break;
    bestSq = ctz(list[local]);
    const t = list[local]; for (let k = local; k > 0; k--) list[k] = list[k - 1]; list[0] = t;
  }
  return bestSq;
}
/** Opening position: White on d4 and e5, Black on e4 and d5 (Black to move). Bit index = row * 8 + col. */
export const START_BLACK = (1n << 28n) | (1n << 35n);
export const START_WHITE = (1n << 27n) | (1n << 36n);
