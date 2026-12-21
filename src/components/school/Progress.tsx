"use client";
import { useEffect, useState } from "react";
import { loadSchool, saveSchool, toggle, type SchoolProgress } from "@/lib/school/progress";
import { band, classFor, fineBand } from "@/lib/school/grades";
import { TERMS, type Term } from "@/lib/school/types";

/** "3 of 18 topics" next to a unit in the index. */
export function UnitMeter({ slug, total }: { slug: string; total: number }) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => { setN(loadSchool().topics[slug]?.length ?? 0); }, [slug]);
  if (n === null) return <span className="text-xs text-ash">{total} topics</span>;
  return (
    <span className="flex items-center gap-2 text-xs text-ash">
      {n} of {total}
      <span className="block h-1.5 w-16 overflow-hidden rounded-full bg-ridge" aria-hidden="true"><span className="block h-full bg-flame" style={{ width: `${(n / total) * 100}%` }} /></span>
    </span>
  );
}

/** A checklist that remembers what you have ticked, for topics or projects. */
export function Checklist({ slug, kind, items, render }: { slug: string; kind: "topics" | "projects"; items: { id: string; label: React.ReactNode }[]; render?: "compact" }) {
  const [p, setP] = useState<SchoolProgress | null>(null);
  useEffect(() => { setP(loadSchool()); }, []);
  const done = new Set(p?.[kind][slug] ?? []);
  const flip = (id: string) => { if (!p) return; const n = toggle(p, kind, slug, id); setP(n); saveSchool(n); };
  return (
    <ul className={render === "compact" ? "space-y-1" : "space-y-2"}>
      {items.map((it) => (
        <li key={it.id}>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-1 py-1.5 hover:bg-dusk">
            <input type="checkbox" checked={done.has(it.id)} onChange={() => flip(it.id)} disabled={!p} className="mt-1 h-4 w-4 shrink-0 accent-[#f0802c]" />
            <span className={done.has(it.id) ? "text-ash line-through decoration-ash/60" : "text-sand"}>{it.label}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

/** The mark box on a unit page: same data as the Scoreboard, so a mark typed here shows there and back. */
export function UnitScore({ slug, credits, defaultTerm }: { slug: string; credits: number; defaultTerm: Term }) {
  const [p, setP] = useState<SchoolProgress | null>(null);
  const [text, setText] = useState("");
  useEffect(() => { const x = loadSchool(); setP(x); const sc = x.grades[slug]?.score; setText(sc === undefined ? "" : String(sc)); }, [slug]);
  const set = (patch: { score?: number; term?: Term }) => setP((prev) => {
    if (!prev) return prev;
    const cur = { ...(prev.grades[slug] ?? {}), ...patch };
    if (cur.score === undefined) delete cur.score;
    const n = { ...prev, grades: { ...prev.grades, [slug]: cur } }; saveSchool(n); return n;
  });
  const sc = p?.grades[slug]?.score;
  const term = p?.grades[slug]?.term ?? defaultTerm;
  const b = sc === undefined ? null : band(sc), f = sc === undefined ? null : fineBand(sc);
  return (
    <section aria-label="Your mark" className="rounded-2xl border border-flame/60 bg-dusk p-5">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor={`mark-${slug}`} className="block text-sm text-dune">Your final mark</label>
          <div className="mt-1 flex items-center gap-2">
            <input id={`mark-${slug}`} inputMode="decimal" placeholder="—" value={text} disabled={!p}
              onChange={(e) => { const v = e.target.value.replace(",", ".").trim(); if (v !== "" && !/^\d{0,3}(\.\d{0,2})?$/.test(v)) return; setText(v); const n = Number(v); set({ score: v === "" || v === "." || !Number.isFinite(n) || n > 100 ? undefined : n }); }}
              aria-invalid={Number(text) > 100}
              className="h-14 w-28 rounded-xl border border-ridge bg-night px-3 text-right font-mono text-3xl text-bone focus:border-flame focus:outline-none" />
            <span className="font-display text-2xl text-dune">%</span>
          </div>
        </div>
        <div className="min-w-32">
          <p className="text-sm text-dune">Letter grade</p>
          <p className={`font-display text-4xl ${sc === undefined ? "text-ash" : sc >= 70 ? "text-[#8fd6a8]" : sc >= 50 ? "text-flame" : "text-[#ff8a80]"}`}>{b ? b.letter : "·"}</p>
        </div>
        <div>
          <p className="text-sm text-dune">GPA points</p>
          <p className="font-mono text-2xl text-bone">{f ? f.points.toFixed(1) : "–"}<span className="ml-2 text-sm text-ash">{b ? `4-point ${b.points.toFixed(1)}` : ""}</span></p>
        </div>
        <div>
          <label htmlFor={`term-${slug}`} className="block text-sm text-dune">Semester taken</label>
          <select id={`term-${slug}`} value={term} disabled={!p} onChange={(e) => set({ term: e.target.value as Term })} className="mt-1 h-11 rounded-lg border border-ridge bg-night px-2 text-sm text-sand">
            {TERMS.filter((t) => t.id !== "track" && t.id !== "ai").map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            {defaultTerm === "ai" && <option value="ai">AI specialisation</option>}
          </select>
        </div>
      </div>
      <p className="mt-3 text-xs text-ash">{sc === undefined ? `${credits} credits. ` : `${classFor(sc)} range. ${credits} credits, so this unit adds ${(f!.points * credits).toFixed(1)} of ${(4 * credits).toFixed(0)} possible grade points. `}<a href="/school/scores" className="text-flame underline">See all marks, means and GPA</a></p>
    </section>
  );
}
