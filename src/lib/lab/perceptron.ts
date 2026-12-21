/** The perceptron (Rosenblatt, 1958): a single neuron that draws a line. Labels are +1 and -1. */
export interface Pt { x: number; y: number; label: 1 | -1 }
export interface Model { w1: number; w2: number; b: number }
export const predict = (m: Model, x: number, y: number): 1 | -1 => (m.w1 * x + m.w2 * y + m.b >= 0 ? 1 : -1);
/** One pass over the data. Returns the updated model and how many points were misclassified. */
export function epoch(m: Model, pts: Pt[], lr = 1): { model: Model; mistakes: number } {
  let { w1, w2, b } = m;
  let mistakes = 0;
  for (const p of pts) {
    if (predict({ w1, w2, b }, p.x, p.y) !== p.label) {
      w1 += lr * p.label * p.x; w2 += lr * p.label * p.y; b += lr * p.label; mistakes++;
    }
  }
  return { model: { w1, w2, b }, mistakes };
}
export function train(pts: Pt[], maxEpochs = 1000): { model: Model; epochs: number; converged: boolean } {
  let model: Model = { w1: 0, w2: 0, b: 0 };
  for (let e = 1; e <= maxEpochs; e++) {
    const r = epoch(model, pts);
    model = r.model;
    if (r.mistakes === 0) return { model, epochs: e, converged: true };
  }
  return { model, epochs: maxEpochs, converged: false };
}
