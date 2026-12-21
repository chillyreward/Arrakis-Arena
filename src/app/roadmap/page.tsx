import Link from "next/link";
import { GAMES } from "@/lib/games";
import { STAGES } from "@/lib/roadmap";
import { RANKS } from "@/lib/ranks";

export const metadata = { title: "Roadmap" };
const label = { done: "Done", now: "In progress", planned: "Planned" } as const;
export default function Roadmap() {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-16 pt-14">
      <h1 className="text-5xl text-bone sm:text-6xl">The long walk, 2027 and 2028</h1>
      <p className="mt-4 max-w-xl text-dune">The campaign map. Each stage ends with something that works, is tested and is live. The plan lives in <code className="text-sand">ROADMAP.md</code> in the repository; this page mirrors it.</p>
      <ol className="relative mt-12 border-l-2 border-sand/30 pl-8">
        {STAGES.map((s) => (
          <li key={s.when} className="relative mb-10">
            <i aria-hidden="true" className={`absolute -left-[2.45rem] top-2 h-4 w-4 rounded-full border-2 ${s.status === "done" ? "border-flame bg-flame" : s.status === "now" ? "border-flame bg-night ring-4 ring-flame/30" : "border-ridge bg-night"}`} />
            <p className="text-sm text-dune">{s.when} · {label[s.status]}</p>
            <h2 className="text-3xl text-bone">{s.title}</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sand">{s.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </li>
        ))}
      </ol>
      <h2 className="mt-12 text-3xl text-bone">Ranks</h2>
      <p className="mt-2 text-dune">Earned by finishing lessons, in any Path.</p>
      <ul className="mt-4 divide-y divide-ridge border-y border-ridge">
        {RANKS.map((r) => <li key={r.name} className="flex justify-between py-2 text-sand"><span>{r.name}</span><span className="text-dune">{r.at} lessons</span></li>)}
      </ul>
      <h2 className="mt-12 text-3xl text-bone">Every discipline, with its target</h2>
      <ul className="mt-4 divide-y divide-ridge border-y border-ridge">
        {GAMES.map((g) => <li key={g.slug} className="flex min-h-12 items-center justify-between gap-3 py-2"><Link href={`/games/${g.slug}`} className="text-bone hover:text-flame">{g.name}</Link><span className="text-sm text-dune">{g.due}</span></li>)}
      </ul>
    </div>
  );
}
