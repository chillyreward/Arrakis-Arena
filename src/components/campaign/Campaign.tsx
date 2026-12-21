"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { QUARTERS, WEEK, campaignProgress, quarterFor } from "@/lib/campaign";
import { tierById } from "@/lib/levels/tiers";
import { dayStr } from "@/lib/srs/scheduler";

export default function Campaign() {
  const [today, setToday] = useState("2027-01-04");
  useEffect(() => setToday(dayStr()), []);
  const cur = quarterFor(today), prog = campaignProgress(today);
  const daysLeft = Math.max(0, Math.round((Date.parse("2029-01-31") - Date.parse(today)) / 864e5));
  const before = today < "2027-01-04";
  return (
    <div className="space-y-12">
      <section className="rise rounded-3xl border border-flame/60 bg-dusk p-6">
        <p className="text-sm text-dune">{before ? "The campaign starts on Monday 4 January 2027" : `Now: ${cur.label} · ${cur.title}`}</p>
        <p className="mt-1 font-display text-4xl text-bone">{daysLeft} days to January 2029</p>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-ridge" role="progressbar" aria-valuenow={Math.round(prog * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Campaign progress">
          <div className="h-full rounded-full bg-gradient-to-r from-[#a8571c] to-flame transition-all duration-1000" style={{ width: `${Math.max(1.5, prog * 100)}%` }} />
        </div>
        <div className="mt-2 flex justify-between text-xs text-ash"><span>Jan 2027 · Pyon</span><span>Jan 2029 · Kwisatz Haderach</span></div>
      </section>

      <section aria-labelledby="quarters">
        <h2 id="quarters" className="text-3xl text-bone">Eight quarters</h2>
        <ol className="mt-6 space-y-5 border-l-2 border-ridge pl-6">
          {QUARTERS.map((q, i) => {
            const now = q.id === cur.id && !before, past = today > q.end;
            return (
              <li key={q.id} className="rise relative" style={{ animationDelay: `${i * 0.05}s` }}>
                <span aria-hidden="true" className={`absolute -left-[33px] top-2 h-4 w-4 rounded-full border-2 ${now ? "animate-pulse border-flame bg-flame" : past ? "border-flame bg-night" : "border-ridge bg-night"}`} />
                <details open={now || (before && i === 0)} className={`rounded-2xl border p-5 ${now ? "border-flame bg-dusk" : "border-ridge"}`}>
                  <summary className="flex cursor-pointer flex-wrap items-baseline justify-between gap-2">
                    <span><span className="text-sm text-dune">{q.label}</span><span className="ml-3 font-display text-2xl text-bone">{q.title}</span></span>
                    <span className="rounded-full border border-flame/60 px-3 py-0.5 text-xs text-flame">{tierById(q.tier).name}</span>
                  </summary>
                  <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                    <div><dt className="text-dune">School</dt><dd className="mt-1 text-sand">{q.school}</dd></div>
                    <div><dt className="text-dune">Milestone</dt><dd className="mt-1 text-sand">{q.milestone}</dd></div>
                    <div><dt className="text-dune">Tracks</dt><dd className="mt-1"><ul className="list-inside list-disc text-sand">{q.tracks.map((t) => <li key={t}>{t}</li>)}</ul></dd></div>
                    <div className="space-y-3"><div><dt className="text-dune">Games</dt><dd className="mt-1 text-sand">{q.games}</dd></div><div><dt className="text-dune">Body</dt><dd className="mt-1 text-sand">{q.body}</dd></div></div>
                  </dl>
                  <div className="mt-4 flex flex-wrap gap-2">{q.links.map((l) => <Link key={l.href} href={l.href} className="min-h-11 rounded-full border border-ridge px-4 py-2.5 text-sm text-sand hover:border-flame">{l.label} →</Link>)}</div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="week">
        <h2 id="week" className="text-3xl text-bone">A normal week</h2>
        <p className="mt-1 text-dune">Thursday stays free. Change your rest day on <Link href="/body" className="text-flame underline">Gym and food</Link>.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {WEEK.map((d) => (
            <div key={d.day} className={`rounded-2xl border p-4 ${d.day === "Thursday" ? "border-flame/50 bg-flame/10" : "border-ridge bg-dusk"}`}>
              <h3 className="font-display text-xl text-bone">{d.day}</h3>
              <ul className="mt-2 space-y-1 text-sm text-sand">{d.blocks.map((b) => <li key={b}>· {b}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="unis" className="rounded-3xl border border-ridge p-6">
        <h2 id="unis" className="text-3xl text-bone">Where it leads</h2>
        <p className="mt-2 text-sand">National University of Singapore, Carnegie Mellon, MIT and the University of Tokyo all weigh the same things for a research master&apos;s in ML or robotics: strong grades in maths-heavy units, real projects you can explain in depth, research experience, and letters from people who have seen your work. Requirements, tests and deadlines change every year, so read each programme&apos;s own admissions page in mid-2028 and plan from that.</p>
        <p className="mt-3 text-sm text-dune">Track your average on the <Link href="/school/scores" className="text-flame underline">Scoreboard</Link>: it shows what you need on the remaining units to finish with First Class Honours.</p>
      </section>
    </div>
  );
}
