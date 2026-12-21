"use client";
import { useState } from "react";
import { C, Button, LabFrame } from "./kit";
import * as pc from "@/lib/lab/perceptron";

const S = 360;
const PRESETS: Record<string, pc.Pt[]> = {
  "Separable": [[-0.7, -0.5, -1], [-0.5, -0.8, -1], [-0.8, 0.1, -1], [-0.3, -0.2, -1], [0.5, 0.6, 1], [0.7, 0.2, 1], [0.3, 0.8, 1], [0.8, 0.7, 1], [0.1, 0.4, 1]].map(([x, y, l]) => ({ x, y, label: l as 1 | -1 })),
  "XOR": [[-0.6, -0.6, -1], [0.6, 0.6, -1], [-0.6, 0.6, 1], [0.6, -0.6, 1]].map(([x, y, l]) => ({ x, y, label: l as 1 | -1 })),
};
export default function PerceptronLab() {
  const [pts, setPts] = useState<pc.Pt[]>(PRESETS["Separable"]);
  const [m, setM] = useState<pc.Model>({ w1: 0, w2: 0, b: 0 });
  const [ep, setEp] = useState(0), [mistakes, setMistakes] = useState<number | null>(null);
  const [cls, setCls] = useState<1 | -1>(1);
  const reset = (p = pts) => { setPts(p); setM({ w1: 0, w2: 0, b: 0 }); setEp(0); setMistakes(null); };
  const X = (v: number) => ((v + 1) / 2) * S, Y = (v: number) => ((1 - v) / 2) * S;
  const add = (e: React.MouseEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2; reset([...pts, { x, y, label: cls }]); };
  const run = (k: number) => { let model = m, mis = mistakes, e = ep; for (let i = 0; i < k; i++) { const r = pc.epoch(model, pts); model = r.model; mis = r.mistakes; e++; if (!r.mistakes) break; } setM(model); setEp(e); setMistakes(mis); };
  const line = (() => { if (Math.abs(m.w2) < 1e-9 && Math.abs(m.w1) < 1e-9) return null; const f = (x: number) => -(m.w1 * x + m.b) / m.w2; return Math.abs(m.w2) > 1e-9 ? [-1, f(-1), 1, f(1)] : [-m.b / m.w1, -1, -m.b / m.w1, 1]; })();
  return (
    <LabFrame title="A neuron that draws a line" readout={ep === 0 ? "Click the board to add points. Press Train." : mistakes === 0 ? `Done in ${ep} ${ep === 1 ? "pass" : "passes"}: every point is on the right side.` : `Pass ${ep}: ${mistakes} points still wrong. ${ep > 50 ? "It may never settle: this data is not linearly separable." : ""}`}
      note="Each wrong point nudges the line towards it: w ← w + label·x. If a separating line exists, this always finds one (Novikoff, 1962). XOR has none.">
      <svg viewBox={`0 0 ${S} ${S}`} onClick={add} role="img" aria-label="Scatter plot. Click to add a point of the selected class" className="mx-auto w-full max-w-sm cursor-crosshair rounded-2xl bg-night touch-manipulation">
        {line && <line x1={X(line[0])} y1={Y(line[1])} x2={X(line[2])} y2={Y(line[3])} stroke={C.flame} strokeWidth="2" />}
        {pts.map((p, i) => p.label === 1 ? <circle key={i} cx={X(p.x)} cy={Y(p.y)} r="7" fill={C.fremen} /> : <rect key={i} x={X(p.x) - 6} y={Y(p.y) - 6} width="12" height="12" fill={C.sand} />)}
      </svg>
      <div className="flex flex-wrap gap-2">
        <Button on={cls === 1} onClick={() => setCls(1)}>● Add blue</Button><Button on={cls === -1} onClick={() => setCls(-1)}>■ Add sand</Button>
        <Button onClick={() => run(1)}>Train one pass</Button><Button onClick={() => run(100)}>Train to the end</Button>
        {Object.keys(PRESETS).map((k) => <Button key={k} onClick={() => reset(PRESETS[k])}>{k}</Button>)}
      </div>
    </LabFrame>
  );
}
