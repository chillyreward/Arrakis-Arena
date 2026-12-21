/** Jigsaw geometry: tab directions per edge and the outline path of each piece (pure, testable). */
export interface Cut { cols: number; rows: number; h: number[][]; v: number[][] } // h[r][c]: edge below row r at column c (+1 tab down); v[r][c]: edge right of column c
export function cut(cols: number, rows: number, rand: () => number): Cut {
  const s = () => (rand() < 0.5 ? 1 : -1);
  return { cols, rows, h: Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, s)), v: Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, s)) };
}
/** Tabs of piece (r, c): top, right, bottom, left; +1 sticks out, -1 goes in, 0 flat edge. */
export function tabs(k: Cut, r: number, c: number): [number, number, number, number] {
  return [r === 0 ? 0 : -k.h[r - 1][c], c === k.cols - 1 ? 0 : k.v[r][c], r === k.rows - 1 ? 0 : k.h[r][c], c === 0 ? 0 : -k.v[r][c - 1]];
}
/** SVG path for a piece whose square spans (x, y) to (x + w, y + h). */
export function piecePath(t: [number, number, number, number], x: number, y: number, w: number, h: number): string {
  const edge = (x0: number, y0: number, dx: number, dy: number, tab: number) => {
    // dx, dy: edge vector; normal points outward (rotate edge clockwise 90°)
    const nx = dy, ny = -dx, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nnx = -nx / L, nny = -ny / L;
    if (!tab) return `L ${x0 + dx} ${y0 + dy}`;
    const p = (a: number, b: number) => `${x0 + ux * a * L + nnx * b * L * tab} ${y0 + uy * a * L + nny * b * L * tab}`;
    return `L ${p(0.36, 0)} C ${p(0.42, 0)} ${p(0.38, 0.12)} ${p(0.34, 0.2)} C ${p(0.3, 0.3)} ${p(0.42, 0.34)} ${p(0.5, 0.34)} C ${p(0.58, 0.34)} ${p(0.7, 0.3)} ${p(0.66, 0.2)} C ${p(0.62, 0.12)} ${p(0.58, 0)} ${p(0.64, 0)} L ${x0 + dx} ${y0 + dy}`;
  };
  return `M ${x} ${y} ${edge(x, y, w, 0, t[0])} ${edge(x + w, y, 0, h, t[1])} ${edge(x + w, y + h, -w, 0, t[2])} ${edge(x, y + h, 0, -h, t[3])} Z`;
}
