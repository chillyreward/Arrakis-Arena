"use client";
import { useMemo, useState } from "react";
import { C, Button, LabFrame, Slider, lin, poly } from "./kit";
import { rng } from "@/lib/lab/rng";
import * as km from "@/lib/lab/kmeans";

const COL = [C.flame, C.fremen, C.good, C.sand, "#a06bd1", "#4fb59a"];
const makeData = (seed: number) => { const r = rng(seed); const cs = [{ x: -2.5, y: -1.5 }, { x: 2.5, y: -1 }, { x: 0, y: 2.5 }]; return cs.flatMap((c) => Array.from({ length: 40 }, () => ({ x: c.x + r.normal() * 0.8, y: c.y + r.normal() * 0.8 }))); };
export default function KMeansLab() {
  const [seed, setSeed] = useState(1), [k, setK] = useState(3);
  const pts = useMemo(() => makeData(seed), [seed]);
  const [run, setRun] = useState(0);
  const result = useMemo(() => km.fit(pts, k, rng(seed * 31 + k + run).next), [pts, k, seed, run]);
  const [stage, setStage] = useState(99);
  const X = lin(-6, 6, 0, 480), Y = lin(-5, 5, 320, 0);
  const iters = result.history.length;
  const shown = Math.min(stage, iters - 1);
  // replay: recompute to the chosen iteration
  const replay = useMemo(() => { let centers = km.seedPlusPlus(pts, k, rng(seed * 31 + k + run).next); let labels = km.assign(pts, centers); for (let i = 0; i < shown; i++) { centers = km.update(pts, labels, centers); labels = km.assign(pts, centers); } return { centers, labels }; }, [pts, k, seed, run, shown]);
  return (
    <LabFrame title="Finding groups nobody labelled" readout={<>Iteration {shown} of {iters - 1} · inertia <span className="font-mono text-bone">{result.history[shown].toFixed(1)}</span>. Lower is tighter. {shown === iters - 1 ? "Converged: no point changed group." : ""}</>}
      note="Assign each point to its nearest centre, move each centre to the mean of its points, repeat. Inertia can only go down, but it can settle in a poor local minimum: re-seed a few times with k = 3 and k = 5.">
      <div className="flex flex-wrap gap-4">
        <Slider label="Groups (k)" value={k} min={1} max={6} step={1} onChange={(v) => { setK(v); setStage(99); }} />
        <svg viewBox="0 0 160 40" className="h-11 w-40" role="img" aria-label="Inertia by iteration"><path d={poly(result.history.map((_, i) => (i / Math.max(1, iters - 1)) * 150 + 5), result.history.map((h) => 35 - (h / result.history[0]) * 30))} fill="none" stroke={C.flame} strokeWidth="2" /></svg>
      </div>
      <svg viewBox="0 0 480 320" role="img" aria-label="Scatter plot of points coloured by group with the group centres marked" className="w-full rounded-2xl bg-night">
        {pts.map((p, i) => <circle key={i} cx={X(p.x)} cy={Y(p.y)} r="4" fill={COL[replay.labels[i] % COL.length]} opacity="0.85" />)}
        {replay.centers.map((c, i) => <g key={i}><circle cx={X(c.x)} cy={Y(c.y)} r="9" fill="none" stroke={C.bone} strokeWidth="3" /><circle cx={X(c.x)} cy={Y(c.y)} r="4" fill={COL[i % COL.length]} /></g>)}
      </svg>
      <div className="flex flex-wrap gap-2"><Button onClick={() => setStage((s) => Math.min(Math.min(s, iters - 1) + 1, iters - 1))}>Next iteration</Button><Button onClick={() => setStage(99)}>Run to the end</Button><Button onClick={() => { setRun((r) => r + 1); setStage(0); }}>Re-seed</Button><Button onClick={() => { setSeed((s) => s + 1); setStage(99); }}>New data</Button></div>
    </LabFrame>
  );
}
