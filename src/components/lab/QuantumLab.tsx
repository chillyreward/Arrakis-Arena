"use client";
import { useState } from "react";
import { Button, C, LabFrame } from "./kit";
import { apply1, cnot, label, prob, zero, type State } from "@/lib/lab/quantum";

/** Two qubits. Apply gates, watch the amplitudes, see entanglement appear. */
export default function QuantumLab() {
  const [s, setS] = useState<State>(zero(2));
  const [ops, setOps] = useState<string[]>([]);
  const g = (name: "H" | "X" | "Z" | "S", q: number) => { setS((x) => apply1(x, name, q)); setOps((o) => [...o, `${name} on q${q}`]); };
  const cx = () => { setS((x) => cnot(x, 0, 1)); setOps((o) => [...o, "CNOT q0→q1"]); };
  const p = prob(s);
  // A two-qubit state is a product (unentangled) exactly when a00·a11 − a01·a10 = 0.
  const re = s[0][0] * s[3][0] - s[0][1] * s[3][1] - (s[1][0] * s[2][0] - s[1][1] * s[2][1]);
  const im = s[0][0] * s[3][1] + s[0][1] * s[3][0] - (s[1][0] * s[2][1] + s[1][1] * s[2][0]);
  const entangled = Math.hypot(re, im) > 1e-9;
  const fmt = (v: number) => (Math.abs(v) < 1e-9 ? "0" : v.toFixed(3));
  return (
    <LabFrame title="Two-qubit circuit" note="Rows are the four basis states |q1 q0⟩. Bar length is the probability of reading that result. Amplitudes can be negative or complex; probabilities never are."
      readout={<>Circuit: {ops.length ? ops.join(", ") : "nothing yet (both qubits start at 0)"}. {entangled ? "The qubits are entangled: you cannot describe one without the other." : "The qubits are independent."}</>}>
      <div className="flex flex-wrap gap-2">
        {(["H", "X", "Z", "S"] as const).flatMap((n) => [0, 1].map((q) => <Button key={n + q} onClick={() => g(n, q)}>{n} q{q}</Button>))}
        <Button onClick={cx}>CNOT q0→q1</Button>
        <Button onClick={() => { setS(zero(2)); setOps([]); }}>Reset</Button>
      </div>
      <svg viewBox="0 0 360 150" className="w-full" role="img" aria-label={`Probabilities: ${p.map((v, i) => `${label(i, 2)} ${(v * 100).toFixed(0)} percent`).join(", ")}`}>
        {p.map((v, i) => (
          <g key={i} transform={`translate(0 ${10 + i * 34})`}>
            <text x="0" y="17" fill={C.sand} fontSize="14" fontFamily="monospace">{label(i, 2)}</text>
            <rect x="50" y="4" width="200" height="18" rx="4" fill={C.ridge} />
            <rect x="50" y="4" width={200 * v} height="18" rx="4" fill={C.flame} />
            <text x="258" y="17" fill={C.bone} fontSize="12" fontFamily="monospace">{fmt(s[i][0])}{Math.abs(s[i][1]) > 1e-9 ? `${s[i][1] >= 0 ? "+" : "−"}${fmt(Math.abs(s[i][1]))}i` : ""}</text>
          </g>
        ))}
      </svg>
      <p className="text-sm text-dune">Try: H on q0, then CNOT. You get a Bell state: half |00⟩, half |11⟩, never |01⟩ or |10⟩. Then try H on q0 twice and see it undo itself: interference.</p>
    </LabFrame>
  );
}
