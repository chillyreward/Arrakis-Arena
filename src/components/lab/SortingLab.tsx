"use client";
import { useMemo, useState } from "react";
import { Button, C, LabFrame, Slider, lin, poly } from "./kit";
import { SORTERS, makeInput, type Order } from "@/lib/lab/sorting";
import { rng } from "@/lib/lab/rng";

const NAMES = { insertion: "Insertion", merge: "Merge", quick: "Quick (last pivot)", heap: "Heap" } as const;
const COLS = { insertion: C.bad, merge: C.good, quick: C.flame, heap: C.fremen };
/** Count comparisons for growing n and compare the curves with n log₂ n and n²/2. */
export default function SortingLab() {
  const [order, setOrder] = useState<Order>("random");
  const [maxN, setMaxN] = useState(200);
  const data = useMemo(() => {
    const ns = Array.from({ length: 10 }, (_, k) => Math.max(2, Math.round(((k + 1) * maxN) / 10)));
    const out: Record<string, number[]> = {};
    for (const [k, f] of Object.entries(SORTERS)) out[k] = ns.map((n) => f(makeInput(n, order, rng(n).next)).comparisons);
    return { ns, out };
  }, [order, maxN]);
  const top = Math.max(...Object.values(data.out).flat(), (maxN * maxN) / 2);
  const X = lin(0, maxN, 40, 340), Y = lin(0, top, 190, 12);
  const last = data.ns.length - 1;
  return (
    <LabFrame title="Sorting, counted" note="Each curve counts comparisons, the usual cost measure for comparison sorts. The dashed lines are n log₂ n and n²/2."
      readout={<>At n = {data.ns[last]} on {order} input: {Object.keys(SORTERS).map((k) => `${NAMES[k as keyof typeof NAMES]} ${data.out[k][last].toLocaleString()}`).join(" · ")}.</>}>
      <div className="flex flex-wrap gap-2">{(["random", "sorted", "reversed"] as Order[]).map((o) => <Button key={o} on={order === o} onClick={() => setOrder(o)}>{o} input</Button>)}</div>
      <Slider label="Largest n" value={maxN} min={20} max={600} step={20} onChange={setMaxN} />
      <svg viewBox="0 0 360 210" className="w-full" role="img" aria-label="Comparisons against input size for four sorting algorithms">
        <line x1="40" y1="190" x2="340" y2="190" stroke={C.ash} /><line x1="40" y1="12" x2="40" y2="190" stroke={C.ash} />
        <path d={poly(data.ns.map(X), data.ns.map((n) => Y(n * Math.log2(n))))} fill="none" stroke={C.sand} strokeDasharray="4 4" />
        <path d={poly(data.ns.map(X), data.ns.map((n) => Y((n * n) / 2)))} fill="none" stroke={C.ash} strokeDasharray="4 4" />
        {Object.keys(SORTERS).map((k) => <path key={k} d={poly(data.ns.map(X), data.out[k].map(Y))} fill="none" stroke={COLS[k as keyof typeof COLS]} strokeWidth="2.5" />)}
        <text x="44" y="24" fill={C.ash} fontSize="10">comparisons</text><text x="300" y="204" fill={C.ash} fontSize="10">n</text>
      </svg>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">{Object.keys(SORTERS).map((k) => <li key={k} className="flex items-center gap-1.5"><i className="h-2 w-4 rounded" style={{ background: COLS[k as keyof typeof COLS] }} /><span className="text-sand">{NAMES[k as keyof typeof NAMES]}</span></li>)}</ul>
      <p className="text-sm text-dune">Switch to sorted input and watch two things swap places: insertion sort becomes the fastest, and textbook quicksort becomes as slow as n²/2.</p>
    </LabFrame>
  );
}
