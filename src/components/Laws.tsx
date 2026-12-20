"use client";
import { useEffect, useState } from "react";
export default function Laws({ slug, laws }: { slug: string; laws: string[] }) {
  const key = `arena-laws-${slug}`;
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(key) || "[]")); } catch {} }, [key]);
  const toggle = (i: number) => { const n = done.includes(i) ? done.filter((x) => x !== i) : [...done, i]; setDone(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch {} };
  return (
    <div>
      <p className="font-mono text-xs text-flame">{done.length}/{laws.length} LAWS LEARNED</p>
      <ol className="mt-4 space-y-3">
        {laws.map((l, i) => (
          <li key={i}><label className="flex cursor-pointer gap-3 rounded-2xl border border-ridge bg-dusk p-4 hover:border-dune">
            <input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} className="mt-1 h-4 w-4 accent-[#d2691e]" />
            <span className={done.includes(i) ? "text-ash line-through" : "text-sand"}><b className="mr-2 font-mono text-xs text-flame">LAW {i + 1}</b>{l}</span>
          </label></li>
        ))}
      </ol>
    </div>
  );
}
