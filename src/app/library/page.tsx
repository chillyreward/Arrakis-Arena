import Link from "next/link";
import { GAMES } from "@/lib/games";
export const metadata = { title: "Library · Arrakis Arena" };
export default function Library() {
  return (
    <div className="mx-auto max-w-4xl px-5 pt-14">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-flame">The Bene Gesserit shelf</p>
      <h1 className="mt-3 text-5xl text-bone sm:text-6xl">Library</h1>
      <p className="mt-4 max-w-xl text-dune">Books that teach each discipline, grouped by game. Start with the first one under each heading.</p>
      <div className="mt-10 space-y-10">
        {GAMES.filter((g) => g.books.length).map((g) => (
          <section key={g.slug}><h2 className="text-3xl"><Link href={`/games/${g.slug}`} className="text-bone hover:text-flame">{g.name}</Link></h2>
            <ul className="mt-3 divide-y divide-ridge border-y border-ridge">{g.books.map((b) => <li key={b.title} className="flex justify-between gap-4 py-3"><span className="text-bone">{b.title}</span><span className="text-sm text-ash">{b.by}</span></li>)}</ul></section>
        ))}
      </div>
    </div>
  );
}
