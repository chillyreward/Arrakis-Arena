"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Path } from "@/lib/teach/types";
import { doneLessons } from "@/lib/store/api";
import { isUnlocked } from "@/lib/teach/paths";
import { tierForPosition } from "@/lib/levels/tiers";

export default function PathView({ path }: { path: Path }) {
  const [done, setDone] = useState<Record<string, { stars: number }> | null>(null);
  useEffect(() => { doneLessons().then(setDone); }, []);
  const d = done ?? {};
  const count = path.lessons.filter((l) => d[l.id]).length;
  const currentIdx = path.lessons.findIndex((l) => !d[l.id]);
  return (
    <div className="mx-auto max-w-2xl px-5 pb-16 pt-12">
      <h1 className="text-5xl text-bone sm:text-6xl">{path.name}</h1>
      <p className="mt-2 text-dune">{path.tagline} {done ? `${count} of ${path.lessons.length} lessons done.` : ""}</p>
      <ol className="relative mt-10 border-l-2 border-sand/30 pl-8">
        {path.lessons.map((l, i) => {
          const unlocked = done ? isUnlocked(path, i, d) : i === 0;
          const isNow = i === currentIdx;
          const body = (
            <>
              <i aria-hidden="true" className={`absolute -left-[2.35rem] top-5 h-4 w-4 rounded-full border-2 ${d[l.id] ? "border-flame bg-flame" : isNow ? "border-flame bg-night ring-4 ring-flame/30" : "border-ridge bg-night"}`} />
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-display text-2xl text-bone sm:text-3xl">{l.title}</span>
                <span className="text-sm text-flame" aria-label={d[l.id] ? `${d[l.id].stars} of 3 stars` : undefined}>{d[l.id] ? "★".repeat(d[l.id].stars) : !unlocked ? "locked" : ""}</span>
              </span>
              <span className="block text-sm text-dune">{l.blurb}</span>
              <span className="mt-1 block text-xs text-ash">{tierForPosition(i, path.lessons.length).name}</span>
            </>
          );
          return (
            <li key={l.id} className="relative mb-3">
              {unlocked ? <Link href={`/path/${path.id}/${l.id}`} className={`block rounded-2xl border px-5 py-4 transition hover:border-flame ${isNow ? "border-flame/70 bg-dusk" : "border-ridge bg-night"}`}>{body}</Link>
                : <div className="block rounded-2xl border border-ridge/60 px-5 py-4 opacity-50" aria-disabled="true">{body}</div>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
