/** Lloyd's algorithm: unsupervised learning in two alternating steps, assign then update. */
export interface P { x: number; y: number }
export const dist2 = (a: P, b: P) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export function assign(pts: P[], centers: P[]): number[] {
  return pts.map((p) => { let best = 0, bd = Infinity; centers.forEach((c, i) => { const d = dist2(p, c); if (d < bd) { bd = d; best = i; } }); return best; });
}
export function update(pts: P[], labels: number[], centers: P[]): P[] {
  return centers.map((c, i) => {
    const m = pts.filter((_, j) => labels[j] === i);
    if (!m.length) return c; // an empty cluster keeps its centre
    return { x: m.reduce((s, p) => s + p.x, 0) / m.length, y: m.reduce((s, p) => s + p.y, 0) / m.length };
  });
}
/** Sum of squared distances to the assigned centre. Lloyd's algorithm never increases this. */
export const inertia = (pts: P[], labels: number[], centers: P[]) => pts.reduce((s, p, j) => s + dist2(p, centers[labels[j]]), 0);
/** k-means++ seeding with a supplied uniform random source. */
export function seedPlusPlus(pts: P[], k: number, rand: () => number): P[] {
  const centers = [pts[Math.floor(rand() * pts.length)]];
  while (centers.length < k) {
    const d = pts.map((p) => Math.min(...centers.map((c) => dist2(p, c))));
    const total = d.reduce((a, b) => a + b, 0);
    if (total === 0) { centers.push(pts[Math.floor(rand() * pts.length)]); continue; }
    let r = rand() * total, i = 0;
    while (i < d.length - 1 && r > d[i]) { r -= d[i]; i++; }
    centers.push(pts[i]);
  }
  return centers.map((c) => ({ ...c }));
}
export function fit(pts: P[], k: number, rand: () => number, maxIter = 100) {
  let centers = seedPlusPlus(pts, k, rand);
  let labels = assign(pts, centers);
  const history = [inertia(pts, labels, centers)];
  for (let i = 0; i < maxIter; i++) {
    centers = update(pts, labels, centers);
    const next = assign(pts, centers);
    history.push(inertia(pts, next, centers));
    if (next.every((l, j) => l === labels[j])) { labels = next; break; }
    labels = next;
  }
  return { centers, labels, history };
}
