/** Sorting algorithms instrumented to count comparisons, so their growth can be compared with n log n and n². */
export type Order = "random" | "sorted" | "reversed";
export function makeInput(n: number, order: Order, rand: () => number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  if (order === "reversed") return a.reverse();
  if (order === "random") for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
type Sorter = (a: number[]) => { sorted: number[]; comparisons: number };
export const insertion: Sorter = (input) => {
  const a = [...input]; let c = 0;
  for (let i = 1; i < a.length; i++) { const x = a[i]; let j = i - 1; while (j >= 0) { c++; if (a[j] > x) { a[j + 1] = a[j]; j--; } else break; } a[j + 1] = x; }
  return { sorted: a, comparisons: c };
};
export const merge: Sorter = (input) => {
  let c = 0;
  const go = (a: number[]): number[] => {
    if (a.length < 2) return a;
    const m = a.length >> 1, l = go(a.slice(0, m)), r = go(a.slice(m)), o: number[] = [];
    let i = 0, j = 0;
    while (i < l.length && j < r.length) { c++; o.push(l[i] <= r[j] ? l[i++] : r[j++]); }
    return o.concat(l.slice(i), r.slice(j));
  };
  return { sorted: go([...input]), comparisons: c };
};
/** Quicksort with the last element as pivot (Lomuto), the textbook version: quadratic on sorted input. */
export const quick: Sorter = (input) => {
  const a = [...input]; let c = 0;
  const stack: [number, number][] = [[0, a.length - 1]];
  while (stack.length) {
    const [lo, hi] = stack.pop()!; if (lo >= hi) continue;
    const p = a[hi]; let i = lo;
    for (let j = lo; j < hi; j++) { c++; if (a[j] < p) { [a[i], a[j]] = [a[j], a[i]]; i++; } }
    [a[i], a[hi]] = [a[hi], a[i]];
    stack.push([lo, i - 1], [i + 1, hi]);
  }
  return { sorted: a, comparisons: c };
};
export const heap: Sorter = (input) => {
  const a = [...input]; let c = 0; const n = a.length;
  const sift = (i: number, size: number) => {
    for (;;) { const l = 2 * i + 1, r = l + 1; let m = i;
      if (l < size) { c++; if (a[l] > a[m]) m = l; }
      if (r < size) { c++; if (a[r] > a[m]) m = r; }
      if (m === i) return; [a[i], a[m]] = [a[m], a[i]]; i = m; }
  };
  for (let i = (n >> 1) - 1; i >= 0; i--) sift(i, n);
  for (let end = n - 1; end > 0; end--) { [a[0], a[end]] = [a[end], a[0]]; sift(0, end); }
  return { sorted: a, comparisons: c };
};
export const SORTERS = { insertion, merge, quick, heap };
