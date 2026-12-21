/**
 * A tiny state-vector quantum simulator for a few qubits. Amplitudes are complex numbers stored as [re, im].
 * Basis state index: qubit 0 is the rightmost bit, so with 2 qubits index 1 = |01⟩ means qubit 0 is 1.
 */
export type C = [number, number];
export type State = C[];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const zero = (n: number): State => Array.from({ length: 1 << n }, (_, i) => (i === 0 ? [1, 0] : [0, 0]) as C);
const R = Math.SQRT1_2;
/** Single-qubit gates as 2 × 2 matrices [[a, b], [c, d]]. */
export const GATES: Record<string, [C, C, C, C]> = {
  H: [[R, 0], [R, 0], [R, 0], [-R, 0]],
  X: [[0, 0], [1, 0], [1, 0], [0, 0]],
  Y: [[0, 0], [0, -1], [0, 1], [0, 0]],
  Z: [[1, 0], [0, 0], [0, 0], [-1, 0]],
  S: [[1, 0], [0, 0], [0, 0], [0, 1]],
  T: [[1, 0], [0, 0], [0, 0], [R, R]],
};
export function apply1(s: State, gate: keyof typeof GATES, q: number): State {
  const [a, b, c, d] = GATES[gate];
  const out = s.map((x) => [...x] as C);
  const bit = 1 << q;
  for (let i = 0; i < s.length; i++) {
    if (i & bit) continue;
    const j = i | bit;
    out[i] = add(mul(a, s[i]), mul(b, s[j]));
    out[j] = add(mul(c, s[i]), mul(d, s[j]));
  }
  return out;
}
/** CNOT: flips the target where the control is 1. */
export function cnot(s: State, control: number, target: number): State {
  const out = s.map((x) => [...x] as C);
  for (let i = 0; i < s.length; i++) if ((i >> control) & 1) out[i ^ (1 << target)] = s[i];
  return out;
}
export const prob = (s: State) => s.map(([re, im]) => re * re + im * im);
/** Probability that qubit q reads 1. */
export const probOne = (s: State, q: number) => prob(s).reduce((t, p, i) => t + ((i >> q) & 1 ? p : 0), 0);
/** Measure qubit q with a random number r in [0, 1): collapse and renormalise. */
export function measure(s: State, q: number, r: number): { bit: 0 | 1; state: State } {
  const p1 = probOne(s, q), bit: 0 | 1 = r < p1 ? 1 : 0, norm = Math.sqrt(bit ? p1 : 1 - p1);
  return { bit, state: s.map((a, i) => (((i >> q) & 1) === bit ? [a[0] / norm, a[1] / norm] : [0, 0])) };
}
export const label = (i: number, n: number) => "|" + i.toString(2).padStart(n, "0") + "⟩";
/** Grover search on n qubits for one marked item, k iterations. Returns the final state. */
export function grover(n: number, marked: number, k: number): State {
  let s = zero(n);
  for (let q = 0; q < n; q++) s = apply1(s, "H", q);
  for (let it = 0; it < k; it++) {
    s = s.map((a, i) => (i === marked ? [-a[0], -a[1]] : a)); // oracle: flip the sign of the marked amplitude
    const mean = s.reduce((t, a) => add(t, a), [0, 0] as C).map((v) => v / s.length) as C;
    s = s.map((a) => [2 * mean[0] - a[0], 2 * mean[1] - a[1]]); // diffusion: reflect about the mean
  }
  return s;
}
