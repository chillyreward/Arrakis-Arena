import Link from "next/link";
import { TIERS } from "@/lib/levels/tiers";
import { GAME_LEVELS } from "@/lib/levels/game-levels";
import { GAMES } from "@/lib/games";
export const metadata = { title: "How the levels work" };

const DEEP: Record<string, { feels: string; aids: string; opponent: string; climb: string; school: string }> = {
  pyon: { feels: "You are learning the rules. Losing teaches you what the pieces do.", aids: "Hints, undo, checks and previews are all on.", opponent: "Computer opponents choose weak moves on purpose.", climb: "Move up when you win three games in a row without hints.", school: "Reading and small exercises: can you explain the idea?" },
  fremen: { feels: "You know the rules and start to plan.", aids: "Most aids on, some limited (a few hints).", opponent: "Opponents play sensible moves with some noise.", climb: "Move up after winning three of your last five.", school: "The coursework a lecturer would set." },
  fedaykin: { feels: "You need technique: patterns, openings, counting.", aids: "Few aids. Undo usually off.", opponent: "Opponents are strong and rarely careless.", climb: "Move up after winning three of five with no aids.", school: "A project that uses the unit for something real." },
  sardaukar: { feels: "Small mistakes lose. You review your games afterwards.", aids: "No hints. Mistakes are not marked.", opponent: "Opponents play their best move almost every time.", climb: "Move up when you win one in three; that is already very strong.", school: "Work a strong master's applicant would show." },
  kwisatz: { feels: "Everything at full strength. Most attempts fail, and that is the point.", aids: "None, and some games add a penalty for errors.", opponent: "Full strength, plus handicaps against you in some games.", climb: "The top. Stay here by winning sometimes, learning always.", school: "Research-level: something new, written up for others." },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-5xl text-bone">How the levels work</h1>
      <p className="mt-3 max-w-2xl text-dune">Every game, Path lesson and School project uses the same five levels, named after the people of Dune. A level always means the same kind of challenge, so Fedaykin in chess feels like Fedaykin in Nonograms.</p>
      <ol className="mt-10 space-y-5">
        {TIERS.map((t, i) => (
          <li key={t.id} className="rise rounded-3xl border border-ridge bg-dusk p-6" style={{ animationDelay: `${i * 0.06}s` }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-3xl text-bone"><span className="mr-3 text-flame">{i + 1}</span>{t.name}</h2><span className="rounded-full border border-flame/60 px-3 py-0.5 text-sm text-flame">{t.plain}</span></div>
            <p className="mt-1 italic text-dune">{t.motto}</p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {([["What it feels like", "feels"], ["Aids", "aids"], ["Opponents", "opponent"], ["When to move up", "climb"], ["In the School", "school"]] as const).map(([k, f]) => <div key={f}><dt className="text-dune">{k}</dt><dd className="text-sand">{DEEP[t.id][f]}</dd></div>)}
            </dl>
          </li>
        ))}
      </ol>
      <h2 className="mt-16 text-3xl text-bone">Game by game</h2>
      <p className="mt-1 text-dune">Exactly what changes at each level. The same text sits under the level picker in every game.</p>
      <div className="mt-6 space-y-3">
        {GAMES.filter((g) => GAME_LEVELS[g.slug]).map((g) => (
          <details key={g.slug} className="rounded-2xl border border-ridge p-4">
            <summary className="cursor-pointer font-display text-xl text-bone">{g.name}</summary>
            <table className="mt-3 w-full text-left text-sm"><tbody>{TIERS.map((t) => <tr key={t.id} className="border-t border-ridge align-top"><th scope="row" className="w-40 py-2 pr-3 font-normal text-flame">{t.name}</th><td className="py-2 text-sand">{GAME_LEVELS[g.slug][t.id]}</td></tr>)}</tbody></table>
            <Link href={`/games/${g.slug}`} className="mt-2 inline-block min-h-11 py-2.5 text-sm text-flame">Play {g.name} →</Link>
          </details>
        ))}
      </div>
      <p className="mt-10 text-sm text-ash">Path lessons follow the ladder too: the first fifth of a Path is Pyon and the last fifth Kwisatz Haderach. The <Link href="/campaign" className="text-flame underline">two-year campaign</Link> sets the level to aim for each quarter.</p>
    </div>
  );
}
