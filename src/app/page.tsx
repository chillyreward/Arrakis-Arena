import Link from "next/link";
import { GAMES, HOUSES } from "@/lib/games";
export default function Home() {
  const now = GAMES.filter((g) => g.playable), soon = GAMES.filter((g) => !g.playable);
  return (
    <>
      <section className="ripple relative overflow-hidden border-b border-ridge">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-20 sm:pt-28">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-flame">A training ground for the mind</p>
          <h1 className="mt-5 max-w-3xl text-5xl font-medium leading-[1.02] text-bone sm:text-7xl">Learn the games the way Paul learned the desert.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-dune">Every game here has laws to know, a way of thinking to adopt, and a board to play on. Start with the rules, study how masters see, then prove it in play. Target: fluent in all of them by the end of 2027.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#path" className="rounded-full bg-flame px-6 py-3 text-sm font-medium text-night hover:bg-sand">Begin the training</Link>
            <Link href="/roadmap" className="rounded-full border border-dune/40 px-6 py-3 text-sm hover:border-flame hover:text-flame">See the 2027 roadmap</Link>
          </div>
          <svg viewBox="0 0 1200 120" className="absolute inset-x-0 bottom-0 h-24 w-full text-dusk" preserveAspectRatio="none" aria-hidden><path fill="currentColor" d="M0 90 C 200 30 330 120 520 70 C 700 20 820 110 1000 60 C 1100 35 1160 60 1200 70 V120 H0Z" /></svg>
        </div>
      </section>
      <section id="path" className="mx-auto max-w-6xl px-5 pt-16">
        <h2 className="text-4xl text-bone">Playable now</h2>
        <p className="mt-2 max-w-lg text-dune">Nine disciplines with full laws, strategy notes and a board you can play.</p>
        <ul className="mt-8 divide-y divide-ridge border-y border-ridge">
          {now.map((g, i) => (
            <li key={g.slug}>
              <Link href={`/games/${g.slug}`} className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-5 sm:grid-cols-[3rem_1fr_14rem_auto]">
                <span className="font-mono text-sm text-ash">{String(i + 1).padStart(2, "0")}</span>
                <span><span className="font-display text-3xl text-bone group-hover:text-flame sm:text-4xl">{g.name}</span><span className="mt-1 block max-w-md text-sm text-dune">{g.tagline}</span></span>
                <span className="hidden items-center gap-2 text-sm sm:flex"><i className="h-2 w-2 rounded-full" style={{ background: HOUSES[g.house].color }} />{g.house}</span>
                <span className="font-mono text-xs text-flame">PLAY →</span>
              </Link>
            </li>
          ))}
        </ul>
        <h2 className="mt-16 text-4xl text-bone">On the roadmap</h2>
        <p className="mt-2 max-w-lg text-dune">Laws and thinking are written. Boards arrive through 2027.</p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {soon.map((g) => (
            <li key={g.slug}><Link href={`/games/${g.slug}`} className="flex items-center justify-between rounded-2xl border border-ridge bg-dusk px-5 py-4 hover:border-dune">
              <span><span className="font-display text-2xl text-bone">{g.name}</span><span className="block text-xs text-ash">{g.house}</span></span><span className="font-mono text-xs text-dune">{g.due}</span>
            </Link></li>
          ))}
        </ul>
      </section>
    </>
  );
}
