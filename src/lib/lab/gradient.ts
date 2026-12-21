/**
 * Gradient descent on a two-parameter bowl f(x, y) = (a x^2 + b y^2) / 2, the simplest picture of "learning":
 * the loss is the height, the parameters are where you stand, the gradient points uphill.
 * a and b are the curvatures. When they differ a lot the bowl is a long thin valley, which is what real
 * training landscapes look like and why momentum and adaptive methods exist.
 */
export interface Bowl { a: number; b: number }
export interface GD { x: number; y: number; vx: number; vy: number }
export const loss = (p: Bowl, s: { x: number; y: number }) => (p.a * s.x * s.x + p.b * s.y * s.y) / 2;
export const grad = (p: Bowl, s: { x: number; y: number }) => ({ gx: p.a * s.x, gy: p.b * s.y });
/** One step of (heavy-ball) gradient descent. momentum = 0 is plain gradient descent. */
export function step(p: Bowl, s: GD, lr: number, momentum: number): GD {
  const { gx, gy } = grad(p, s);
  const vx = momentum * s.vx - lr * gx;
  const vy = momentum * s.vy - lr * gy;
  return { x: s.x + vx, y: s.y + vy, vx, vy };
}
export function run(p: Bowl, start: { x: number; y: number }, lr: number, momentum: number, n: number): GD[] {
  const out: GD[] = [{ ...start, vx: 0, vy: 0 }];
  for (let i = 0; i < n; i++) out.push(step(p, out[i], lr, momentum));
  return out;
}
/** Plain gradient descent is stable only when lr < 2 / (largest curvature). */
export const stableLimit = (p: Bowl) => 2 / Math.max(p.a, p.b);
