import Link from "next/link";
import { GAMES, HOUSES } from "@/lib/games";
export default function Home() {
  const now = GAMES.filter((g) => g.playable), soon = GAMES.filter((g) => !g.playable);
  return (
    <>
      <section className="relative overflow-hidden border-b border-ridge" style={{ background: "linear-gradient(180deg,#f7b25e 0%,#ee7d2a 38%,#b8431a 72%,#5e1f0c 100%)" }}>
        <div aria-hidden="true" className="pointer-events-none absolute right-[-4rem] top-14 h-64 w-64 rounded-full sm:right-24 sm:h-80 sm:w-80" style={{ background: "radial-gradient(circle,#ffe2a8 0%,#ffc774 55%,rgba(255,199,116,0) 72%)" }} />
        <div className="relative mx-auto max-w-6xl px-5 pb-40 pt-20 sm:pb-52 sm:pt-28">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-night/80">A training ground for the mind</p>
          <h1 className="mt-5 max-w-3xl text-5xl font-medium leading-[1.02] text-night sm:text-7xl">Learn the way Paul learned the desert.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-night/90">French first, then every board and logic game worth knowing. Laws to learn, a way of thinking to adopt, and a board to prove it on. Works on your phone, even offline.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/french" className="rounded-full bg-night px-6 py-3 text-sm font-medium text-sand hover:bg-dusk">Start learning French</Link>
            <Link href="#path" className="rounded-full border border-night/60 px-6 py-3 text-sm text-night hover:bg-night/10">Play the games</Link>
          </div>
        </div>
        <svg viewBox="0 0 1200 220" className="absolute inset-x-0 bottom-0 h-40 w-full sm:h-52" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#7a2c10" d="M0 120 C 150 60 260 140 430 96 C 600 52 720 130 900 88 C 1040 56 1130 90 1200 110 V220 H0Z" />
          <path fill="#3a160a" d="M0 170 C 180 110 300 190 520 150 C 700 118 860 200 1040 150 C 1120 130 1170 140 1200 150 V220 H0Z" />
          <path fill="#140a05" d="M0 205 C 220 170 380 215 600 195 C 820 175 980 215 1200 190 V220 H0Z" />
        </svg>
      </section>
      <section className="mx-auto max-w-6xl px-5 pt-14">
        <Link href="/french" className="group grid gap-6 rounded-3xl border border-flame/50 bg-gradient-to-br from-spice/20 via-dusk to-night p-7 transition hover:border-flame sm:grid-cols-[1.4fr_1fr] sm:p-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-flame">New · A1 to B1</p>
            <h2 className="mt-2 text-4xl text-bone group-hover:text-flame sm:text-5xl">Learn French</h2>
            <p className="mt-3 max-w-lg text-sand">A daily duel on spaced repetition, a conjugation engine, dictation with the Voice, le/la speed rounds and sentence building. Saved on your phone, no account.</p>
          </div>
          <ul className="grid grid-cols-2 gap-2 self-center text-sm text-dune">
            {["Spaced repetition", "Conjugation drill", "Dictation", "Le or la", "Streak and XP", "Offline"].map((t) => <li key={t} className="rounded-xl border border-ridge bg-night/60 px-3 py-2">{t}</li>)}
          </ul>
        </Link>
      </section>
      <section id="path" className="mx-auto max-w-6xl px-5 pt-20">
        <h2 className="text-4xl text-bone">Games, playable now</h2>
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
