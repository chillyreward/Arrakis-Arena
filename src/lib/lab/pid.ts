/**
 * A PID controller holding an ornithopter at a target altitude.
 * Plant: a point mass with gravity, air drag, and a constant downward gust. The controller commands thrust.
 *   m z'' = thrust - m g - drag * z' - gust
 * Thrust is clamped to [0, maxThrust]; a real engine cannot push downward or without limit.
 */
export interface Plant { m: number; g: number; drag: number; gust: number; maxThrust: number }
export interface Gains { kp: number; ki: number; kd: number }
export interface Sim { t: number[]; z: number[]; u: number[] }
export const DEFAULT_PLANT: Plant = { m: 1, g: 9.81, drag: 0.5, gust: 2, maxThrust: 40 };
export function simulate(plant: Plant, gains: Gains, target: number, seconds = 12, dt = 0.01, z0 = 0, antiWindup = true): Sim {
  let z = z0, v = 0, integral = 0, prevErr = target - z0;
  const out: Sim = { t: [], z: [], u: [] };
  const n = Math.round(seconds / dt);
  for (let i = 0; i < n; i++) {
    const err = target - z;
    const deriv = (err - prevErr) / dt;
    // No model of gravity or the gust in here: the controller only sees the error. That is what the I term is for.
    const uRaw = gains.kp * err + gains.ki * integral + gains.kd * deriv;
    const u = Math.min(plant.maxThrust, Math.max(0, uRaw));
    // conditional integration: do not wind up while saturated and pushing further into saturation
    if (!antiWindup || u === uRaw || Math.sign(err) !== Math.sign(uRaw - u)) integral += err * dt;
    const a = (u - plant.m * plant.g - plant.drag * v - plant.gust) / plant.m;
    v += a * dt; z += v * dt; prevErr = err;
    out.t.push((i + 1) * dt); out.z.push(z); out.u.push(u);
  }
  return out;
}
export const finalError = (s: Sim, target: number) => Math.abs(target - s.z[s.z.length - 1]);
export const overshoot = (s: Sim, target: number, z0 = 0) => Math.max(0, (Math.max(...s.z) - target) / Math.abs(target - z0));
