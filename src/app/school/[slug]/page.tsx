import Link from "next/link";
import { notFound } from "next/navigation";
import { TERMS, UNITS, unitBySlug } from "@/lib/school";
import { getPath } from "@/lib/teach/paths";
import { TIERS, tierById } from "@/lib/levels/tiers";
import { Checklist, UnitScore } from "@/components/school/Progress";
import { trackBookHref } from "@/lib/guides";

export function generateStaticParams() { return UNITS.map((u) => ({ slug: u.slug })); }
export function generateMetadata({ params }: { params: { slug: string } }) { const u = unitBySlug(params.slug); return { title: u ? `${u.code === "Track" ? "" : u.code + " "}${u.title}` : "School" }; }

const H = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="scroll-mt-20 text-3xl text-bone">{children}</h2>;
export default function UnitPage({ params }: { params: { slug: string } }) {
  const u = unitBySlug(params.slug);
  if (!u) notFound();
  const term = TERMS.find((t) => t.id === u.term)!;
  const paths = (u.paths ?? []).map(getPath).filter(Boolean);
  const book = trackBookHref(u.slug);
  const order = [...u.projects].sort((a, b) => TIERS.findIndex((t) => t.id === a.tier) - TIERS.findIndex((t) => t.id === b.tier));
  const toc = [["what", "What it is"], ["expect", "What to expect"], ["syllabus", "Syllabus"], ["read", "Books"], ["watch", "Watch"], ["coursework", "Coursework"], ["practice", "Practice"], ["build", "Build"]];
  return (
    <article className="mx-auto max-w-6xl px-5 pb-16 pt-12">
      <Link href="/school" className="text-sm text-dune hover:text-flame">← School</Link>
      <p className="mt-6 text-sm text-dune">{term.title}{u.credits ? ` · ${u.credits} credits` : ""}</p>
      <h1 className="mt-1 text-5xl text-bone sm:text-6xl">{u.code !== "Track" && <span className="mr-3 font-mono text-2xl text-flame sm:text-3xl">{u.code}</span>}{u.title}</h1>
      {book && <a href={book} target="_blank" rel="noopener" className="mt-5 inline-flex min-h-11 items-center rounded-full border border-ridge px-5 text-sm text-bone hover:border-flame">Read the {u.title} track book (PDF)<span className="sr-only"> (opens in a new tab)</span></a>}
      {u.credits && u.term !== "track" ? <div className="mt-8 max-w-3xl"><UnitScore slug={u.slug} credits={u.credits} defaultTerm={u.takenIn ?? u.term} /></div> : null}
      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-14">
          <section aria-labelledby="what" className="space-y-4">
            <H id="what">What it is</H>
            <p className="text-lg leading-relaxed text-sand">{u.what}</p>
            <div className="border-l-2 border-flame pl-4"><p className="text-sm text-dune">Why it matters for you</p><p className="leading-relaxed text-sand">{u.why}</p></div>
          </section>
          {paths.length > 0 && (
            <section aria-label="Lessons in Arena" className="rounded-2xl border border-flame/60 bg-dusk p-5">
              <p className="text-sm text-dune">Learn it here</p>
              <ul className="mt-2 space-y-2">{paths.map((p) => <li key={p!.id}><Link href={`/path/${p!.id}`} className="font-display text-2xl text-bone hover:text-flame">{p!.name} Path</Link><span className="block text-sm text-dune">{p!.tagline} {p!.lessons.length} lessons.</span></li>)}</ul>
            </section>
          )}
          <section aria-labelledby="expect" className="space-y-3"><H id="expect">What to expect</H><ul className="list-disc space-y-2 pl-5 text-sand">{u.expect.map((e, i) => <li key={i}>{e}</li>)}</ul></section>
          <section aria-labelledby="syllabus" className="space-y-4">
            <H id="syllabus">Syllabus</H>
            <p className="text-sm text-ash">Tick a topic when you can explain it without notes.</p>
            {u.topics.map((t) => (
              <div key={t.title}><h3 className="mb-1 text-xl text-flame">{t.title}</h3>
                <Checklist slug={u.slug} kind="topics" render="compact" items={t.points.map((p) => ({ id: `${t.title}::${p}`, label: p }))} /></div>
            ))}
          </section>
          <section aria-labelledby="read" className="space-y-3">
            <H id="read">Books</H>
            <ol className="space-y-3">{u.books.map((b, i) => <li key={b.title} className="border-b border-ridge pb-3"><span className="text-bone"><span className="mr-2 text-ash">{i + 1}.</span><i>{b.title}</i></span>{b.free && <span className="ml-2 rounded-full border border-[#5BB37A]/60 px-2 py-0.5 text-xs text-[#8fd6a8]">free</span>}<span className="block text-sm text-dune">{b.author}</span><span className="block text-sm text-ash">{b.note}</span></li>)}</ol>
          </section>
          <section aria-labelledby="watch" className="space-y-3">
            <H id="watch">Watch</H>
            <ul className="space-y-3">{u.watch.map((w) => <li key={w.channel}><span className="text-bone">{w.channel}</span><span className="block text-sm text-ash">{w.what}</span></li>)}</ul>
            <p className="text-xs text-ash">Search the channel name on YouTube. Watch actively: pause before each answer and work it yourself.</p>
          </section>
          <section aria-labelledby="coursework" className="space-y-3"><H id="coursework">Coursework to set yourself</H><ol className="list-decimal space-y-2 pl-5 text-sand">{u.coursework.map((c, i) => <li key={i}>{c}</li>)}</ol></section>
          <section aria-labelledby="practice" className="space-y-3"><H id="practice">Practice rhythm</H><ul className="list-disc space-y-2 pl-5 text-sand">{u.practice.map((c, i) => <li key={i}>{c}</li>)}</ul></section>
          <section aria-labelledby="build" className="space-y-3">
            <H id="build">Build</H>
            <p className="text-sm text-ash">From Pyon to Kwisatz Haderach. Tick a project when it is finished and pushed.</p>
            <Checklist slug={u.slug} kind="projects" items={order.map((p) => ({ id: p.title, label: <><span className="mr-2 text-sm text-flame">{tierById(p.tier).name}</span><b className="font-medium text-bone">{p.title}.</b> <span className="text-dune">{p.brief}</span></> }))} />
          </section>
        </div>
        <aside className="hidden lg:block"><nav aria-label="On this page" className="sticky top-20 space-y-1 text-sm">{toc.map(([id, n]) => <a key={id} href={`#${id}`} className="block py-1 text-dune hover:text-flame">{n}</a>)}</nav></aside>
      </div>
    </article>
  );
}
