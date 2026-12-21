/** Sudoku helpers: candidates and teaching hints (naked and hidden singles), with a plain-English reason. */
export const rowOf = (i: number) => Math.floor(i / 9);
export const colOf = (i: number) => i % 9;
export const boxOf = (i: number) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);
const UNITS: { name: string; cells: number[] }[] = [
  ...Array.from({ length: 9 }, (_, r) => ({ name: `row ${r + 1}`, cells: Array.from({ length: 9 }, (_, c) => r * 9 + c) })),
  ...Array.from({ length: 9 }, (_, c) => ({ name: `column ${c + 1}`, cells: Array.from({ length: 9 }, (_, r) => r * 9 + c) })),
  ...Array.from({ length: 9 }, (_, b) => ({ name: `box ${b + 1}`, cells: Array.from({ length: 9 }, (_, k) => (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3)) })),
];
const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => [...new Set(UNITS.filter((u) => u.cells.includes(i)).flatMap((u) => u.cells))].filter((x) => x !== i));
export const peersOf = (i: number) => PEERS[i];
/** Digits that can still go in cell i given the filled cells. */
export function candidates(grid: number[], i: number): number[] {
  if (grid[i]) return [];
  const used = new Set(PEERS[i].map((p) => grid[p]).filter(Boolean));
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !used.has(d));
}
export interface Hint { cell: number; digit: number; kind: "naked" | "hidden"; why: string }
const name = (i: number) => `row ${rowOf(i) + 1}, column ${colOf(i) + 1}`;
/** The next move a human would make by looking: a cell with one candidate, or a digit with one home in a unit. */
export function nextHint(grid: number[]): Hint | null {
  for (let i = 0; i < 81; i++) {
    const c = candidates(grid, i);
    if (!grid[i] && c.length === 1) return { cell: i, digit: c[0], kind: "naked", why: `Every other digit already appears in the row, column or box of ${name(i)}. Only ${c[0]} fits.` };
  }
  for (const u of UNITS) for (let d = 1; d <= 9; d++) {
    if (u.cells.some((i) => grid[i] === d)) continue;
    const spots = u.cells.filter((i) => !grid[i] && candidates(grid, i).includes(d));
    if (spots.length === 1) return { cell: spots[0], digit: d, kind: "hidden", why: `In ${u.name}, the digit ${d} has only one place left: ${name(spots[0])}.` };
  }
  return null;
}
/** Cells that currently break the rules (the same digit twice in a row, column or box). */
export function conflicts(grid: number[]): Set<number> {
  const bad = new Set<number>();
  for (const u of UNITS) for (let d = 1; d <= 9; d++) {
    const at = u.cells.filter((i) => grid[i] === d);
    if (at.length > 1) at.forEach((i) => bad.add(i));
  }
  return bad;
}
