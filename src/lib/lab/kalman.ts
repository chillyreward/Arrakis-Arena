/**
 * A one-dimensional Kalman filter tracking a thing that moves at constant velocity, measured with noise.
 * State [position, velocity], measure position only. Written out by hand so nothing is hidden.
 * Predict:  x = F x          P = F P F' + Q
 * Update:   K = P H' / (H P H' + R)     x = x + K (z - H x)     P = (I - K H) P
 */
export interface KF { x: [number, number]; P: [[number, number], [number, number]] }
export const init = (z0: number, r: number): KF => ({ x: [z0, 0], P: [[r, 0], [0, 10]] });
export function predict(f: KF, dt: number, q: number): KF {
  const [p, v] = f.x;
  const P = f.P;
  // F = [[1, dt], [0, 1]];  Q = q * [[dt^3/3, dt^2/2], [dt^2/2, dt]]  (continuous white-noise acceleration)
  const FP = [[P[0][0] + dt * P[1][0], P[0][1] + dt * P[1][1]], [P[1][0], P[1][1]]];
  const FPFt = [[FP[0][0] + dt * FP[0][1], FP[0][1]], [FP[1][0] + dt * FP[1][1], FP[1][1]]];
  return {
    x: [p + dt * v, v],
    P: [[FPFt[0][0] + q * dt ** 3 / 3, FPFt[0][1] + q * dt ** 2 / 2], [FPFt[1][0] + q * dt ** 2 / 2, FPFt[1][1] + q * dt]],
  };
}
export function update(f: KF, z: number, r: number): { f: KF; gain: [number, number] } {
  const S = f.P[0][0] + r;
  const K: [number, number] = [f.P[0][0] / S, f.P[1][0] / S];
  const y = z - f.x[0];
  const x: [number, number] = [f.x[0] + K[0] * y, f.x[1] + K[1] * y];
  const P: [[number, number], [number, number]] = [
    [(1 - K[0]) * f.P[0][0], (1 - K[0]) * f.P[0][1]],
    [f.P[1][0] - K[1] * f.P[0][0], f.P[1][1] - K[1] * f.P[0][1]],
  ];
  return { f: { x, P }, gain: K };
}
