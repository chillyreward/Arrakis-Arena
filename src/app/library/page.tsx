import Link from "next/link";
import { GAMES, HOUSES } from "@/lib/games";
import { GUIDES, TRACK_BOOK_PAGES } from "@/lib/guides";
import { unitBySlug } from "@/lib/school";
import MyPacks from "@/components/library/MyPacks";
export const metadata = { title: "Library · Arrakis Arena" };
export default function Library() {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-14">
      <p className="text-sm text-flame">The Bene Gesserit shelf</p>
      <h1 className="mt-3 text-5xl text-bone sm:text-6xl">Library</h1>
      <p className="mt-4 max-w-xl text-dune">Field guides written for each discipline, your own study packs, and the books worth reading next.</p>

      <section aria-labelledby="guides-h" className="mt-12">
        <h2 id="guides-h" className="text-3xl text-bone">Field guides</h2>
        <p className="mt-2 max-w-2xl text-sm text-dune">One book per game: rules, how strong players think, worked examples and puzzles with answers. Free to read and download.</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <li key={g.slug}>
              <a href={g.href} target="_blank" rel="noopener" className="group flex h-full min-h-11 flex-col rounded-2xl border border-ridge bg-dusk p-4 hover:border-flame focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand">
                <span className="flex items-center gap-2 text-xs" style={{ color: HOUSES[g.house].color }}><i className="h-2 w-2 rounded-full" style={{ background: HOUSES[g.house].color }} />Book {g.number} · House {g.house}</span>
                <span className="mt-2 font-display text-xl text-bone sm:text-2xl group-hover:text-flame">{g.name}</span>
                <span className="mt-auto pt-2 text-xs text-ash">PDF · {g.pages} pages<span className="sr-only"> (opens in a new tab)</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tracks-h" className="mt-14">
        <h2 id="tracks-h" className="text-3xl text-bone">Track books</h2>
        <p className="mt-2 max-w-2xl text-sm text-dune">One book per extra School track: the ideas, worked examples checked by computer, memory hooks and exercises.</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {Object.entries(TRACK_BOOK_PAGES).map(([slug, pages]) => (
            <li key={slug}>
              <a href={`/books/tracks/${slug}.pdf`} target="_blank" rel="noopener" className="group flex h-full min-h-11 flex-col rounded-2xl border border-ridge bg-dusk p-4 hover:border-flame focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand">
                <span className="font-display text-xl text-bone group-hover:text-flame sm:text-2xl">{unitBySlug(slug)?.title ?? slug}</span>
                <span className="mt-auto pt-2 text-xs text-ash">PDF · {pages} pages<span className="sr-only"> (opens in a new tab)</span></span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14"><MyPacks /></div>

      <section aria-labelledby="read-h" className="mt-14">
        <h2 id="read-h" className="text-3xl text-bone">Books to read next</h2>
        <p className="mt-2 max-w-xl text-sm text-dune">Grouped by game. Start with the first one under each heading.</p>
        <div className="mt-8 space-y-10">
          {GAMES.filter((g) => g.books.length).map((g) => (
            <section key={g.slug}><h3 className="text-2xl"><Link href={`/games/${g.slug}`} className="text-bone hover:text-flame">{g.name}</Link></h3>
              <ul className="mt-3 divide-y divide-ridge border-y border-ridge">{g.books.map((b) => <li key={b.title} className="flex justify-between gap-4 py-3"><span className="text-bone">{b.title}</span><span className="text-sm text-ash">{b.by}</span></li>)}</ul></section>
          ))}
        </div>
      </section>
    </div>
  );
}
