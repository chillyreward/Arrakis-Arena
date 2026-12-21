/** Loads the C++ engines compiled to WebAssembly. Every call returns null if WebAssembly is not available. */
type Exp = WebAssembly.Exports & { memory: WebAssembly.Memory };
const lo = (b: bigint) => Number(b & 0xffffffffn) >>> 0;
const hi = (b: bigint) => Number((b >> 32n) & 0xffffffffn) >>> 0;

export interface ReversiWasm {
  moves(P: bigint, O: bigint): bigint;
  flips(P: bigint, O: bigint, sq: number): bigint;
  perft(P: bigint, O: bigint, depth: number): number;
  bestMove(P: bigint, O: bigint, depth: number, emptiesExact: number, nodeLimit: number): number;
}
export interface SudokuWasm { solve(grid: number[], limit?: number): { count: number; solution: number[]; nodes: number } }

const inst = async (bytes: BufferSource) => (await WebAssembly.instantiate(bytes, {})).instance.exports as Exp;

export async function reversiFromBytes(bytes: BufferSource): Promise<ReversiWasm> {
  const e = await inst(bytes);
  const f = e as unknown as Record<string, (...a: number[]) => number>;
  const ret = () => (BigInt(f.ret_hi() >>> 0) << 32n);
  return {
    moves: (P, O) => { const l = f.legal_moves(lo(P), hi(P), lo(O), hi(O)) >>> 0; return BigInt(l) | ret(); },
    flips: (P, O, sq) => { const l = f.flips_of(lo(P), hi(P), lo(O), hi(O), sq) >>> 0; return BigInt(l) | ret(); },
    perft: (P, O, d) => f.perft(lo(P), hi(P), lo(O), hi(O), d),
    bestMove: (P, O, d, ex, nl) => f.best_move(lo(P), hi(P), lo(O), hi(O), d, ex, nl),
  };
}
export async function sudokuFromBytes(bytes: BufferSource): Promise<SudokuWasm> {
  const e = await inst(bytes);
  const f = e as unknown as Record<string, (...a: number[]) => number>;
  return {
    solve(grid, limit = 2) {
      const mem = new Uint8Array(e.memory.buffer);
      const g = f.grid_ptr(), s = f.solution_ptr();
      for (let i = 0; i < 81; i++) mem[g + i] = grid[i] ?? 0;
      const count = f.solve(limit);
      return { count, solution: Array.from(mem.subarray(s, s + 81)), nodes: f.nodes() };
    },
  };
}
async function fetchBytes(url: string): Promise<ArrayBuffer | null> {
  try { if (typeof WebAssembly === "undefined") return null; const r = await fetch(url); return r.ok ? await r.arrayBuffer() : null; } catch { return null; }
}
export const loadReversi = async () => { const b = await fetchBytes("/engines/reversi.wasm"); return b ? reversiFromBytes(b) : null; };
export const loadSudoku = async () => { const b = await fetchBytes("/engines/sudoku.wasm"); return b ? sudokuFromBytes(b) : null; };
