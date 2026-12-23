import Link from "next/link";
import { notFound } from "next/navigation";
import { GAMES, HOUSES, bySlug } from "@/lib/games";
import Laws from "@/components/Laws";
import Board from "@/components/games";
import HowToPlay from "@/components/HowToPlay";
import { guideHref } from "@/lib/guides";
export function generateStaticParams() { return GAMES.map((g) => ({ slug: g.slug })); }
export function generateMetadata({ params }: { params: { slug: string } }) { const g = bySlug(params.slug); return { title: g ? `${g.name} · Arrakis Arena` : "Arrakis Arena" }; }
export default function GamePage({ params }: { params: { slug: string } }) {
  const g = bySlug(params.slug); if (!g) notFound();
  const h = HOUSES[g.house];
  const guide = guideHref(g.slug);
  return (
    <article className="mx-auto max-w-5xl px-5 pt-12">
      <Link href="/#path" className="text-sm text-dune hover:text-flame">← All disciplines</Link>
      <p className="mt-6 flex items-center gap-2 text-sm" style={{ color: h.color }}><i className="h-2 w-2 rounded-full" style={{ background: h.color }} />House {g.house} · {h.creed}</p>
      <h1 className="mt-3 text-5xl text-bone sm:text-7xl">{g.name}</h1>
      {g.slug === "chess" && <Link href="/path/chess" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-flame px-5 text-sm font-medium text-night hover:bg-sand">Learn chess step by step</Link>}
      <p className="mt-3 text-xl italic text-dune">{g.tagline}</p>
      {guide && <a href={guide} target="_blank" rel="noopener" className="mt-4 inline-flex min-h-11 items-center rounded-full border border-ridge px-5 text-sm text-bone hover:border-flame">Read the {g.name} field guide (PDF)<span className="sr-only"> (opens in a new tab)</span></a>}
      <section className="mt-8 rounded-3xl border border-ridge bg-dusk p-6"><h2 className="text-2xl text-flame">How Paul would learn it</h2><p className="mt-2 leading-relaxed">{g.dune}</p></section>
      {g.playable && <section className="mt-10"><HowToPlay slug={g.slug} /></section>}
      <section className="mt-10"><h2 className="mb-4 text-3xl text-bone">The board</h2>
        {g.playable ? <Board slug={g.slug} /> : <div className="rounded-3xl border border-dashed border-ridge p-10 text-center"><p className="font-display text-2xl text-bone">This board arrives {g.due}.</p><p className="mt-2 text-sm text-dune">Study the laws and thinking below while it is being built. Engine plan: {g.engine}</p></div>}
      </section>
      <div className="mt-12 grid gap-10 md:grid-cols-[1.3fr_1fr]">
        <section><h2 className="mb-4 text-3xl text-bone">The laws</h2><Laws slug={g.slug} laws={g.laws} /></section>
        <section><h2 className="mb-4 text-3xl text-bone">How masters think</h2>
          <ul className="space-y-3">{g.thinking.map((t, i) => <li key={i} className="border-l-2 border-flame pl-4 text-sand">{t}</li>)}</ul>
          <h3 className="mb-3 mt-8 text-2xl text-bone">Daily drills</h3>
          <ul className="list-disc space-y-2 pl-5 text-dune">{g.drills.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </section>
      </div>
      {g.books.length > 0 && <section className="mt-12"><h2 className="mb-4 text-3xl text-bone">Read</h2><ul className="grid gap-2 sm:grid-cols-2">{g.books.map((b) => <li key={b.title} className="rounded-xl border border-ridge bg-dusk px-4 py-3"><span className="text-bone">{b.title}</span><span className="block text-xs text-ash">{b.by}</span></li>)}</ul></section>}
      <p className="mt-12 text-sm text-ash">Engine plan: {g.engine}</p>
    </article>
  );
}
