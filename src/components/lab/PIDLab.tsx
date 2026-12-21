"use client";
import { useMemo, useState } from "react";
import { C, LabFrame, Slider, lin, poly } from "./kit";
import * as pid from "@/lib/lab/pid";

export default function PIDLab() {
  const [kp, setKp] = useState(8), [ki, setKi] = useState(0), [kd, setKd] = useState(3), [gust, setGust] = useState(2);
  const target = 10;
  const sim = useMemo(() => pid.simulate({ ...pid.DEFAULT_PLANT, gust }, { kp, ki, kd }, target, 12), [kp, ki, kd, gust]);
  const X = lin(0, 12, 30, 500), Y = lin(-2, 20, 200, 10), U = lin(0, 40, 212, 150);
  const err = pid.finalError(sim, target), os = pid.overshoot(sim, target);
  const sat = sim.u.filter((u) => u >= pid.DEFAULT_PLANT.maxThrust - 1e-9).length / sim.u.length;
  return (
    <LabFrame title="Hold the ornithopter at altitude 10" readout={<>Final error <span className="font-mono text-bone">{err.toFixed(2)}</span> · overshoot <span className="font-mono text-bone">{(os * 100).toFixed(0)}%</span>{sat > 0.05 ? " · thrust is saturated: the engine is the limit, not the gains" : ""}. {err > 0.3 && ki === 0 ? "A steady error under constant load: add some I." : ""}</>}
      note="Thrust = Kp·error + Ki·∫error + Kd·d(error)/dt. The controller knows nothing about gravity or the gust. Try Ki = 0, then raise it; then push Kp high and Kd to 0.">
      <svg viewBox="0 0 520 220" role="img" aria-label="Altitude over twelve seconds compared with the target line" className="w-full rounded-2xl bg-night">
        <line x1="30" x2="500" y1={Y(target)} y2={Y(target)} stroke={C.good} strokeDasharray="5 4" /><text x="34" y={Y(target) - 5} fontSize="11" fill={C.good}>target 10</text>
        <path d={poly(sim.t.filter((_, i) => i % 5 === 0).map(X), sim.z.filter((_, i) => i % 5 === 0).map((z) => Y(Math.max(-2, Math.min(20, z)))))} fill="none" stroke={C.flame} strokeWidth="2.5" />
        <path d={poly(sim.t.filter((_, i) => i % 5 === 0).map(X), sim.u.filter((_, i) => i % 5 === 0).map(U))} fill="none" stroke={C.fremen} strokeWidth="1.5" opacity="0.7" />
        <text x="440" y="214" fontSize="10" fill={C.fremen}>thrust (blue)</text>
      </svg>
      <div className="flex flex-wrap gap-4"><Slider label="Kp (proportional)" value={kp} min={0} max={40} step={0.5} onChange={setKp} /><Slider label="Ki (integral)" value={ki} min={0} max={20} step={0.5} onChange={setKi} /><Slider label="Kd (derivative)" value={kd} min={0} max={15} step={0.5} onChange={setKd} /><Slider label="Constant downdraught" value={gust} min={0} max={8} step={0.5} onChange={setGust} /></div>
    </LabFrame>
  );
}
