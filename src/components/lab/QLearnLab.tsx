"use client";
import { useRef, useState } from "react";
import { C, Button, LabFrame, Slider } from "./kit";
import { rng } from "@/lib/lab/rng";
import * as ql from "@/lib/lab/qlearn";

const ARROW = ["↑", "↓", "←", "→"];
export default function QLearnLab() {
  const w = ql.DEFAULT_WORLD;
  const q = useRef(ql.emptyQ(w));
  const rand = useRef(rng(5).next);
  const [eps, setEps] = useState(0.3), [alpha, setAlpha] = useState(0.5), [gamma, setGamma] = useState(0.95);
  const [ep, setEp] = useState(0), [last, setLast] = useState<{ steps: number; total: number; reached: boolean } | null>(null), [tick, setTick] = useState(0);
  const train = (n: number) => { let r = last; for (let i = 0; i < n; i++) r = ql.episode(w, q.current, rand.current, alpha, gamma, eps); setLast(r); setEp((e) => e + n); setTick((t) => t + 1); };
  const reset = () => { q.current = ql.emptyQ(w); rand.current = rng(5).next; setEp(0); setLast(null); setTick((t) => t + 1); };
  const path = ep > 0 ? ql.policyPath(w, q.current) : [];
  const onPath = new Set(path.map((p) => `${p.r},${p.c}`));
  const end = path.at(-1);
  const arrived = end && w.rows[end.r][end.c] === "G";
  return (
    <LabFrame title="A scout learns the desert" readout={ep === 0 ? "The scout knows nothing. Train some episodes." : <>{ep} episodes · greedy route {arrived ? <span className="text-bone">reaches the sietch in {path.length - 1} steps</span> : end && w.rows[end.r][end.c] === "W" ? <span className="text-bone">still walks into a worm</span> : "does not arrive yet"}. Shortest safe route is 8 steps.</>}
      note="W = a worm patrol (−10), G = the sietch (+10), every step −0.1. Arrows are the best action learned for each cell; the orange outline is the route the scout would walk now.">
      <div key={tick} className="mx-auto grid max-w-xs grid-cols-5 gap-1" role="img" aria-label="Grid world. S is the start, G the sietch, W are sandworms. Arrows show the learned best action.">
        {w.rows.map((row, r) => Array.from(row).map((ch, c) => {
          const best = ep > 0 && ch !== "W" && ch !== "G" ? ql.greedy(q.current, r, c) : -1;
          const v = Math.max(...q.current[r][c]);
          return <div key={`${r}${c}`} className={`flex aspect-square flex-col items-center justify-center rounded-lg text-lg ${onPath.has(`${r},${c}`) ? "outline outline-2 outline-flame" : ""}`} style={{ background: ch === "W" ? "#6b1f14" : ch === "G" ? "#2c5a3b" : ch === "S" ? "#3a2a12" : C.dusk, color: C.bone }}>
            <span className="font-mono text-xs text-ash">{ch === "." ? "" : ch}</span>
            <span aria-hidden="true">{best >= 0 && v !== 0 ? ARROW[best] : ""}</span>
          </div>;
        }))}
      </div>
      <div className="flex flex-wrap gap-4"><Slider label="Exploration (ε)" value={eps} min={0} max={1} step={0.05} onChange={setEps} /><Slider label="Learning rate (α)" value={alpha} min={0.05} max={1} step={0.05} onChange={setAlpha} /><Slider label="Patience (γ)" value={gamma} min={0} max={0.99} step={0.01} onChange={setGamma} /></div>
      <div className="flex flex-wrap gap-2"><Button onClick={() => train(1)}>1 episode</Button><Button onClick={() => train(50)}>50 episodes</Button><Button onClick={() => train(500)}>500 episodes</Button><Button onClick={reset}>Forget everything</Button></div>
    </LabFrame>
  );
}
