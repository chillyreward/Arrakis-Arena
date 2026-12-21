"use client";
import { useEffect, useState } from "react";
import { loadSchool, saveSchool, toggle, type SchoolProgress } from "@/lib/school/progress";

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
