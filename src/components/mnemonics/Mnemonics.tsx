"use client";
import { useEffect, useState } from "react";
import { MNEMONICS } from "@/lib/mnemonics";
import { addMnemonic } from "@/lib/store/api";
import { db } from "@/lib/store/db";

export default function Mnemonics() {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Set<string>>(new Set());
  useEffect(() => { db().cards.where("deck").equals("mnemonics").toArray().then((cs) => setSaved(new Set(cs.map((c) => (c.payload as { id: string }).id)))).catch(() => {}); }, []);
  const save = async (id: string) => { await addMnemonic(id); setSaved((s) => new Set([...s, id])); };
  return (
    <div>
      <button onClick={async () => { for (const m of MNEMONICS) await addMnemonic(m.id); setSaved(new Set(MNEMONICS.map((m) => m.id))); }} className="min-h-11 rounded-full bg-flame px-5 text-sm text-night">Add all {MNEMONICS.length} to Never forget</button>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {MNEMONICS.map((m, i) => (
          <li key={m.id} className="rise" style={{ animationDelay: `${Math.min(i, 10) * 0.04}s` }}>
            <div className="flex h-full flex-col rounded-2xl border border-ridge bg-dusk p-5">
              <p className="text-xs uppercase tracking-widest text-dune">{m.topic} · {m.film}</p>
              <button onClick={() => setOpen({ ...open, [m.id]: !open[m.id] })} aria-expanded={!!open[m.id]} className="mt-2 text-left font-display text-2xl leading-snug text-bone hover:text-flame">
                {m.hook.split(" ").map((w, k) => <span key={k}><span className="text-flame">{w[0]}</span>{w.slice(1)} </span>)}
              </button>
              {open[m.id] ? (
                <ol className="mt-3 space-y-1 text-sm text-sand">{m.items.map((x, k) => <li key={x} className="rise" style={{ animationDelay: `${k * 0.05}s` }}><span className="mr-2 font-mono text-flame">{x[0]}</span>{x}</li>)}{m.note && <li className="pt-1 text-ash">{m.note}</li>}</ol>
              ) : <p className="mt-3 text-sm text-ash">Say the list from the hook, then tap to check.</p>}
              <button disabled={saved.has(m.id)} onClick={() => save(m.id)} className="mt-auto min-h-11 self-start pt-4 text-sm text-flame disabled:text-ash">{saved.has(m.id) ? "✓ In Never forget" : "+ Add to Never forget"}</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
