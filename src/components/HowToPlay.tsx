"use client";
import { useEffect, useState } from "react";
import { HOWTO } from "@/lib/games/howto";

/** Plain-language guide above each board. Open on your first visit to a game, folded after that. */
export default function HowToPlay({ slug }: { slug: string }) {
  const h = HOWTO[slug];
  const key = `arena-howto-seen-${slug}`;
  const [open, setOpen] = useState(true);
  useEffect(() => {
    try { if (localStorage.getItem(key)) setOpen(false); else localStorage.setItem(key, "1"); } catch {}
  }, [key]);
  if (!h) return null;
  return (
    <details open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)} className="group rounded-3xl border border-ridge bg-dusk">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame">
        <span className="font-display text-2xl">How to play</span>
        <span className="text-sm text-dune group-open:hidden">Show</span><span className="hidden text-sm text-dune group-open:inline">Hide</span>
      </summary>
      <div className="grid gap-6 border-t border-ridge px-5 pb-6 pt-5 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-lg leading-relaxed text-bone"><b className="text-flame">Goal.</b> {h.goal}</p>
          <ol className="mt-4 space-y-3">
            {h.steps.map((s, i) => (
              <li key={i} className="flex gap-3 leading-relaxed text-sand">
                <span aria-hidden className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-flame font-mono text-xs text-flame">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="space-y-5">
          {h.legend && (
            <div>
              <h3 className="text-sm font-medium text-dune">On the board</h3>
              <dl className="mt-2 divide-y divide-ridge rounded-2xl border border-ridge">
                {h.legend.map((l) => (
                  <div key={l.mark} className="grid grid-cols-[minmax(5.5rem,auto)_1fr] gap-3 px-3 py-2 text-sm">
                    <dt className="font-mono text-bone">{l.mark}</dt><dd className="text-sand">{l.means}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <p className="rounded-2xl border border-flame/40 bg-night/40 p-4 text-sm leading-relaxed text-sand"><b className="text-flame">Your first game.</b> {h.first}</p>
          {h.mistake && <p className="text-sm leading-relaxed text-dune"><b className="text-bone">Common mistake.</b> {h.mistake}</p>}
        </div>
      </div>
    </details>
  );
}
