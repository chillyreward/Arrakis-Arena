"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { TERMS, UNITS, type Term, type Unit } from "@/lib/school";
import { BANDS, FINE, band, classFor, neededForTarget, summarise, actualTerm, type Basis, type Grades, type Summary } from "@/lib/school/grades";
import { loadSchool, saveSchool, type SchoolProgress } from "@/lib/school/progress";

const DEGREE_TERMS = TERMS.filter((t) => t.id !== "track" && t.id !== "ai");
const fmt = (n: number | null, d = 1) => (n === null ? "–" : n.toFixed(d));
const Pill = ({ s }: { s: Summary }) => (
  <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
    <div><dt className="inline text-ash">Mean </dt><dd className="inline font-mono text-bone">{fmt(s.mean)}%</dd></div>
    <div><dt className="inline text-ash">Weighted </dt><dd className="inline font-mono text-bone">{fmt(s.weighted)}%</dd></div>
    <div><dt className="inline text-ash">GPA </dt><dd className="inline font-mono text-flame">{fmt(s.gpaFine, 2)}</dd></div>
    <div><dt className="inline text-ash">4-point </dt><dd className="inline font-mono text-sand">{fmt(s.gpa, 2)}</dd></div>
    <div><dt className="inline text-ash">Units </dt><dd className="inline font-mono text-bone">{s.units}</dd></div>
  </dl>
);

export default function ScoreBoard() {
  const [p, setP] = useState<SchoolProgress | null>(null);
  const [target, setTarget] = useState(70);
  const [basis, setBasisState] = useState<Basis>("mean");
  const [draft, setDraft] = useState<Record<string, string>>({}); // text being typed, so "72." and "72.5" can be entered
  useEffect(() => { try { const b = localStorage.getItem("arena-grade-basis"); if (b === "mean" || b === "weighted") setBasisState(b); } catch {} }, []);
  const setBasis = (b: Basis) => { setBasisState(b); try { localStorage.setItem("arena-grade-basis", b); } catch {} };
  useEffect(() => { setP(loadSchool()); }, []);
  const g: Grades = p?.grades ?? {};
  const update = (slug: string, patch: Partial<Grades[string]>) => {
    setP((prev) => {
      if (!prev) return prev;
      const cur = { ...(prev.grades[slug] ?? {}), ...patch };
      if (cur.score === undefined) delete cur.score;
      const n = { ...prev, grades: { ...prev.grades, [slug]: cur } };
      saveSchool(n); return n;
    });
  };
  // AI option units count in Year 4 unless moved
  const degreeUnits = useMemo(() => UNITS.filter((u) => u.credits && u.term !== "track"), []);
  const termOf = (u: Unit): Term => (u.term === "ai" && !g[u.slug]?.term ? "y4s1" : actualTerm(u, g));
  const inTerm = (t: Term) => degreeUnits.filter((u) => termOf(u) === t);
  const overall = summarise(degreeUnits, g);
  const need = neededForTarget(UNITS, g, target, basis);
  const avg = basis === "weighted" ? overall.weighted : overall.mean;
  return (
    <div className="space-y-10">
      <section className="grid gap-4 rounded-2xl border border-flame/50 bg-dusk p-5 sm:grid-cols-2">
        <div>
          <p className="text-sm text-dune">Whole degree so far</p>
          <p className="font-display text-5xl text-bone">{fmt(avg)}%</p>
          <p className="text-sm text-sand">{avg === null ? "Enter your first mark below." : `${classFor(avg)} · GPA ${fmt(overall.gpaFine, 2)} of 4.0 (4-point ${fmt(overall.gpa, 2)}) · ${overall.units} units, ${overall.credits} credits`}</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Average used for the class and the target">
            {([["mean", "Plain mean"], ["weighted", "Credit-weighted"]] as [Basis, string][]).map(([b, l]) => <button key={b} role="radio" aria-checked={basis === b} onClick={() => setBasis(b)} className={`min-h-11 rounded-full border px-3 text-xs ${basis === b ? "border-flame bg-flame text-night" : "border-ridge text-sand"}`}>{l}</button>)}
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm text-dune" htmlFor="target">Target final average</label>
          <input id="target" type="number" min={40} max={100} value={target} onChange={(e) => setTarget(Number(e.target.value) || 70)} className="h-11 w-28 rounded-lg border border-ridge bg-night px-3 font-mono text-bone" />
          <p className="text-sm text-sand">{need === null ? "Every unit has a mark." : need > 100 ? `Out of reach: you would need ${need.toFixed(1)}% on every remaining unit.` : `You need an average of ${need.toFixed(1)}% on the ${degreeUnits.filter((u) => g[u.slug]?.score === undefined).length} units without a mark.`}</p>
        </div>
      </section>

      {[1, 2, 3, 4].map((y) => {
        const terms = DEGREE_TERMS.filter((t) => t.id.startsWith(`y${y}`));
        const ys = summarise(terms.flatMap((t) => inTerm(t.id)), g);
        return (
          <section key={y} aria-labelledby={`y${y}`} className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ridge pb-2">
              <h2 id={`y${y}`} className="text-3xl text-flame">Year {y}</h2><Pill s={ys} />
            </div>
            {terms.map((t) => {
              const list = inTerm(t.id);
              if (!list.length) return null;
              return (
                <div key={t.id} className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-xl text-bone">{t.title.replace(`Year ${y}, `, "")}</h3><Pill s={summarise(list, g)} /></div>
                  <ul className="divide-y divide-ridge rounded-xl border border-ridge">
                    {list.map((u) => {
                      const sc = g[u.slug]?.score;
                      return (
                        <li key={u.slug} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2">
                          <Link href={`/school/${u.slug}`} className="min-w-0 basis-full hover:text-flame sm:basis-auto sm:flex-1"><span className="mr-2 whitespace-nowrap font-mono text-xs text-dune">{u.code}</span><span className="text-sand">{u.title}</span> <span className="text-xs text-ash">{u.credits} cr</span></Link>
                          <label className="sr-only" htmlFor={`t-${u.slug}`}>Semester taken for {u.code}</label>
                          <select id={`t-${u.slug}`} value={termOf(u)} onChange={(e) => update(u.slug, { term: e.target.value as Term })} className="h-11 flex-1 rounded-lg border border-ridge bg-night px-2 text-sm text-sand sm:flex-none">
                            {DEGREE_TERMS.map((o) => <option key={o.id} value={o.id}>{o.title.replace("Year ", "Y").replace(", Semester ", " S")}</option>)}
                          </select>
                          <label className="sr-only" htmlFor={`s-${u.slug}`}>Score for {u.code}, percent</label>
                          <input id={`s-${u.slug}`} inputMode="decimal" placeholder="%" value={draft[u.slug] ?? (sc ?? "")} onChange={(e) => { const v = e.target.value.replace(",", ".").trim(); if (v !== "" && !/^\d{0,3}(\.\d{0,2})?$/.test(v)) return; setDraft((d) => ({ ...d, [u.slug]: v })); const n = Number(v); update(u.slug, { score: v === "" || v === "." || !Number.isFinite(n) || n > 100 ? undefined : n }); }}
                            onBlur={() => setDraft((d) => { const n = { ...d }; delete n[u.slug]; return n; })}
                            aria-invalid={draft[u.slug] !== undefined && Number(draft[u.slug]) > 100} className="h-11 w-20 rounded-lg border border-ridge bg-night px-2 text-right font-mono text-bone" />
                          <span className={`w-6 text-center font-display text-xl ${sc === undefined ? "text-ash" : sc >= 70 ? "text-[#8fd6a8]" : sc >= 50 ? "text-flame" : "text-[#ff8a80]"}`}>{sc === undefined ? "·" : band(sc).letter}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </section>
        );
      })}
      <section className="text-sm text-ash">
        <h2 className="text-lg text-dune">How it is worked out</h2>
        <p className="mt-1"><b className="text-sand">Plain mean</b> is the average of your unit percentages. <b className="text-sand">Credit-weighted</b> counts a 5-credit unit five times and a 2-credit unit twice. Pick the one your faculty uses for the class of degree; the target follows the same choice. Marks of 70 and above are First Class, 60 to 69.99 Upper Second, 50 to 59.99 Lower Second, 40 to 49.99 Pass.</p>
        <p className="mt-2"><b className="text-sand">GPA</b> converts each unit to points and weights by credits: {FINE.map((b) => `${b.min}+ = ${b.points}`).join(", ")}. Example: 72 in a 3-credit unit and 67 in a 5-credit unit give (4.0×3 + 3.7×5) / 8 = 3.81.</p>
        <p className="mt-2"><b className="text-sand">4-point</b> is the plain version where each letter is a whole point: {BANDS.map((b) => `${b.letter} ${b.min}+ = ${b.points.toFixed(1)}`).join(", ")}. Universities and WES each convert Kenyan marks their own way, so on applications quote your percentage and class too.</p>
        <p className="mt-2">Type marks exactly as on your transcript. A 69.5 stays a B here unless the transcript shows 70.</p>
        <p className="mt-2">Marks are saved on this device and included in Arena backups. The AI option units sit in Year 4, Semester I until you move them.</p>
      </section>
    </div>
  );
}
