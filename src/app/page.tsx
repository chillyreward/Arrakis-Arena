import { GetApp } from "@/components/PwaBits";
import Link from "next/link";
import { GAMES, HOUSES } from "@/lib/games";
import Today from "@/components/Today";
export default function Home() {
  const now = GAMES.filter((g) => g.playable), soon = GAMES.filter((g) => !g.playable);
  return (
    <>
      <section className="relative overflow-hidden border-b border-ridge" style={{ background: "linear-gradient(180deg,#f7b25e 0%,#ee7d2a 38%,#b8431a 72%,#5e1f0c 100%)" }}>
        <div aria-hidden="true" className="pointer-events-none absolute right-[-4rem] top-14 h-64 w-64 rounded-full sm:right-24 sm:h-80 sm:w-80" style={{ background: "radial-gradient(circle,#ffe2a8 0%,#ffc774 55%,rgba(255,199,116,0) 72%)" }} />
        <div className="relative mx-auto max-w-6xl px-5 pb-36 pt-16 sm:pb-48 sm:pt-24">
          <h1 className="max-w-3xl text-5xl font-medium leading-[1.02] text-night sm:text-7xl">Learn the way Paul learned the desert.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-night/90">French first, then every board and logic game worth knowing. Short lessons that correct you as you go, a diary of the long walk, and everything saved on your own device.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#today" className="min-h-11 rounded-full bg-night px-6 py-3 text-sm font-medium text-sand hover:bg-dusk">Start today&apos;s session</Link>
            <Link href="#games" className="min-h-11 rounded-full border border-night/60 px-6 py-3 text-sm text-night hover:bg-night/10">Play the games</Link>
          </div>
        </div>
        <svg viewBox="0 0 1200 220" className="absolute inset-x-0 bottom-0 h-36 w-full sm:h-48" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#7a2c10" d="M0 120 C 150 60 260 140 430 96 C 600 52 720 130 900 88 C 1040 56 1130 90 1200 110 V220 H0Z" />
          <path fill="#3a160a" d="M0 170 C 180 110 300 190 520 150 C 700 118 860 200 1040 150 C 1120 130 1170 140 1200 150 V220 H0Z" />
          <path fill="#140a05" d="M0 205 C 220 170 380 215 600 195 C 820 175 980 215 1200 190 V220 H0Z" />
        </svg>
      </section>
      <Today />
      <section aria-label="Get the app" className="mx-auto max-w-6xl px-5 pt-10"><GetApp compact /></section>
      <section id="games" className="mx-auto max-w-6xl px-5 pt-20">
        <h2 className="text-4xl text-bone">Games, playable now</h2>
        <p className="mt-2 max-w-lg text-dune">Nine disciplines with the laws, how masters think, and a board to play on. Chess teaches and corrects as you play.</p>
        <ul className="mt-8 divide-y divide-ridge border-y border-ridge">
          {now.map((g) => (
            <li key={g.slug}>
              <Link href={`/games/${g.slug}`} className="group grid min-h-16 grid-cols-[1fr_auto] items-center gap-4 py-5 sm:grid-cols-[1fr_14rem_auto]">
                <span><span className="font-display text-3xl text-bone group-hover:text-flame sm:text-4xl">{g.name}</span><span className="mt-1 block max-w-md text-sm text-dune">{g.tagline}</span></span>
                <span className="hidden items-center gap-2 text-sm text-dune sm:flex"><i className="h-2 w-2 rounded-full" style={{ background: HOUSES[g.house].color }} />House {g.house}</span>
                <span className="text-sm text-flame">Play →</span>
              </Link>
            </li>
          ))}
        </ul>
        <h2 className="mt-16 text-4xl text-bone">On the roadmap</h2>
        <p className="mt-2 max-w-lg text-dune">Laws and thinking are written. Boards arrive through 2027 and 2028.</p>
        <ul className="mt-6 divide-y divide-ridge border-y border-ridge">
          {soon.map((g) => (
            <li key={g.slug}><Link href={`/games/${g.slug}`} className="flex min-h-14 items-center justify-between gap-4 py-3 hover:text-flame">
              <span><span className="font-display text-2xl text-bone">{g.name}</span><span className="ml-3 text-sm text-ash">House {g.house}</span></span><span className="text-sm text-dune">{g.due}</span>
            </Link></li>
          ))}
        </ul>
      </section>
    </>
  );
}
