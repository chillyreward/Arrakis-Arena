"use client";
import { useMemo, useState } from "react";
import { C, Button, LabFrame, Slider, lin, poly } from "./kit";
import { rng } from "@/lib/lab/rng";
import * as kf from "@/lib/lab/kalman";

export default function KalmanLab() {
  const [noise, setNoise] = useState(2), [trust, setTrust] = useState(2), [seed, setSeed] = useState(3);
  const dt = 0.1, N = 150, v = 2;
  const sim = useMemo(() => {
    const r = rng(seed); const R = trust * trust;
    let f = kf.init(0, R); const truth: number[] = [], z: number[] = [], est: number[] = [], gain: number[] = [];
    for (let i = 1; i <= N; i++) { const tr = v * i * dt; const m = tr + r.normal() * noise; f = kf.predict(f, dt, 0.05); const u = kf.update(f, m, R); f = u.f; truth.push(tr); z.push(m); est.push(f.x[0]); gain.push(u.gain[0]); }
    const rmse = (a: number[]) => Math.sqrt(a.reduce((s, x, i) => s + (x - truth[i]) ** 2, 0) / a.length);
    return { truth, z, est, gain, rawErr: rmse(z), kfErr: rmse(est) };
  }, [noise, trust, seed]);
  const X = lin(0, N, 30, 500), Y = lin(-4, 34, 200, 10);
  const xs = Array.from({ length: N }, (_, i) => X(i));
  return (
    <LabFrame title="Believing the right amount" readout={<>Raw sensor error (RMS) <span className="font-mono text-bone">{sim.rawErr.toFixed(2)}</span> · filtered <span className="font-mono text-bone">{sim.kfErr.toFixed(2)}</span> · final gain <span className="font-mono text-bone">{sim.gain.at(-1)!.toFixed(2)}</span>. {trust < noise * 0.5 ? "You trust the sensor far more than it deserves: the estimate chases the noise." : trust > noise * 2 ? "You distrust the sensor too much: the estimate lags and is slow to correct." : "Roughly calibrated."}</>}
      note="A scout drifts at a steady speed; a noisy sensor reports where it is. The filter predicts, then corrects by a fraction (the gain) of each surprise. Set 'assumed noise' equal to the real noise for the best result, then break it on purpose.">
      <svg viewBox="0 0 520 220" role="img" aria-label="True position, noisy measurements and the filter estimate over time" className="w-full rounded-2xl bg-night">
        {sim.z.map((m, i) => <circle key={i} cx={xs[i]} cy={Y(m)} r="2" fill={C.ash} opacity="0.7" />)}
        <path d={poly(xs, sim.truth.map(Y))} fill="none" stroke={C.good} strokeWidth="2" strokeDasharray="5 4" />
        <path d={poly(xs, sim.est.map(Y))} fill="none" stroke={C.flame} strokeWidth="2.5" />
        <text x="34" y="20" fontSize="11" fill={C.ash}>dots: sensor</text><text x="110" y="20" fontSize="11" fill={C.good}>dashed: truth</text><text x="190" y="20" fontSize="11" fill={C.flame}>line: filter</text>
      </svg>
      <div className="flex flex-wrap gap-4"><Slider label="Real sensor noise (σ)" value={noise} min={0.2} max={6} step={0.2} onChange={setNoise} /><Slider label="Assumed sensor noise" value={trust} min={0.2} max={6} step={0.2} onChange={setTrust} /></div>
      <div className="flex gap-2"><Button onClick={() => setSeed((s) => s + 1)}>New run</Button></div>
    </LabFrame>
  );
}
