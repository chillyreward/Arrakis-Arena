"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { C, Button, LabFrame, Slider, lin, poly } from "./kit";
import * as gd from "@/lib/lab/gradient";

const W = 520, H = 340, R = 6;
export default function GradientLab() {
  const [lr, setLr] = useState(0.12), [mom, setMom] = useState(0), [ratio, setRatio] = useState(8);
  const [n, setN] = useState(0), [playing, setPlaying] = useState(false);
  const bowl = useMemo(() => ({ a: 1, b: ratio }), [ratio]);
  const path = useMemo(() => gd.run(bowl, { x: 5, y: 1.2 }, lr, mom, 400), [bowl, lr, mom]);
  const timer = useRef<number | null>(null);
  useEffect(() => { if (!playing) return; timer.current = window.setInterval(() => setN((k) => { if (k >= 400) { setPlaying(false); return k; } return k + 1; }), 60); return () => { if (timer.current) clearInterval(timer.current); }; }, [playing]);
  useEffect(() => setN(0), [lr, mom, ratio]);
  const X = lin(-R, R, 0, W), Y = lin(-3.4, 3.4, H, 0);
  const cur = path[Math.min(n, path.length - 1)];
  const shown = path.slice(0, n + 1).filter((p) => Math.abs(p.x) < 50 && Math.abs(p.y) < 50);
  const limit = gd.stableLimit(bowl);
  const L = gd.loss(bowl, cur);
  const status = !isFinite(L) || L > 1e4 ? "Diverging: the steps are overshooting the valley." : L < 1e-3 ? "Converged." : n === 0 ? "Press Step or Run." : "Descending.";
  return (
    <LabFrame title="Walk down the valley" readout={<>Step {n} · loss <span className="font-mono text-bone">{isFinite(L) ? L.toExponential(2) : "∞"}</span> · plain descent is stable only below lr = <span className="font-mono text-bone">{limit.toFixed(3)}</span>. {status}</>}
      note="Loss f(x, y) = (x² + ratio·y²) / 2. The rings are equal-loss contours. Try lr 0.25 with ratio 8, then fix it by lowering lr or adding momentum.">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Contour plot of a long valley with the path of gradient descent drawn on it" className="w-full rounded-2xl bg-night">
        {[0.5, 2, 5, 10, 18].map((c) => <ellipse key={c} cx={X(0)} cy={Y(0)} rx={X(Math.sqrt(2 * c / bowl.a)) - X(0)} ry={Math.abs(Y(Math.sqrt(2 * c / bowl.b)) - Y(0))} fill="none" stroke={C.ridge} strokeWidth="1.5" />)}
        <path d={poly(shown.map((p) => X(p.x)), shown.map((p) => Y(p.y)))} fill="none" stroke={C.flame} strokeWidth="2" />
        {shown.map((p, i) => <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={i === shown.length - 1 ? 5 : 2} fill={i === shown.length - 1 ? C.sand : C.flame} />)}
        <circle cx={X(0)} cy={Y(0)} r="4" fill="none" stroke={C.good} strokeWidth="2" />
      </svg>
      <div className="flex flex-wrap gap-4">
        <Slider label="Learning rate" value={lr} min={0.01} max={0.3} step={0.01} onChange={setLr} />
        <Slider label="Momentum" value={mom} min={0} max={0.95} step={0.05} onChange={setMom} />
        <Slider label="Valley steepness (ratio)" value={ratio} min={1} max={30} step={1} onChange={setRatio} />
      </div>
      <div className="flex flex-wrap gap-2"><Button onClick={() => setN((k) => Math.min(k + 1, 400))}>Step</Button><Button on={playing} onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Run"}</Button><Button onClick={() => { setPlaying(false); setN(0); }}>Reset</Button></div>
    </LabFrame>
  );
}
