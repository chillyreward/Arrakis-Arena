import Link from "next/link";
import { TERMS, UNITS, unitsIn } from "@/lib/school";
import { UnitMeter } from "@/components/school/Progress";
import { TIERS } from "@/lib/levels/tiers";

export const metadata = { title: "School" };
export default function School() {
  const topicCount = (slug: string) => UNITS.find((u) => u.slug === slug)!.topics.reduce((t, x) => t + x.points.length, 0);
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-5xl text-bone sm:text-6xl">School</h1>
      <p className="mt-3 max-w-2xl text-lg text-dune">Every unit from Year 2 Semester II to the end of the degree, the AI specialisation, and extra tracks. Each page says what the subject is, why it matters for machine learning, what to expect, the syllabus, which books and channels to use, the coursework to set yourself, a weekly practice rhythm, and projects from Pyon to Kwisatz Haderach.</p>
      <Link href="/school/scores" className="mt-6 flex max-w-2xl items-center justify-between rounded-2xl border border-flame/60 bg-dusk px-5 py-4 hover:border-flame"><span><span className="block text-sm text-dune">Scoreboard</span><span className="font-display text-2xl text-bone">Your marks, means and GPA by semester and year</span></span><span aria-hidden="true" className="text-2xl text-flame">→</span></Link>
      <details className="mt-6 max-w-2xl rounded-2xl border border-ridge bg-dusk p-5 text-sand">
        <summary className="cursor-pointer font-display text-xl text-bone">How to study a unit here</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>Read <b>What it is</b> and <b>Why it matters</b> before the first lecture.</li>
          <li>Start the first book on the list and the first channel. Do not collect resources; finish one.</li>
          <li>Tick syllabus topics only when you can explain them without notes.</li>
          <li>Do the coursework before your lecturer sets it. Then the real assignment is revision.</li>
          <li>Keep the weekly practice rhythm. Twenty minutes a day beats a weekend cram.</li>
          <li>Build one project per unit. Climb the ladder: {TIERS.map((t) => t.name).join(", ")}.</li>
          <li>Where a unit has Arena lessons, do them: wrong answers go to your drills and come back.</li>
        </ol>
        <p className="mt-3 text-xs text-ash">Syllabi here follow what these units usually cover. Your lecturer's official outline wins: compare it with the topic list on the first day.</p>
      </details>
      {TERMS.map((t) => (
        <section key={t.id} className="mt-12" aria-labelledby={`t-${t.id}`}>
          <h2 id={`t-${t.id}`} className="text-3xl text-flame">{t.title}</h2>
          <p className="text-sm text-ash">{t.blurb}</p>
          <ul className="mt-4 divide-y divide-ridge border-y border-ridge">
            {unitsIn(t.id).map((u) => (
              <li key={u.slug}>
                <Link href={`/school/${u.slug}`} className="flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 transition hover:bg-dusk focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame sm:px-2">
                  <span className="flex items-baseline gap-4">
                    <span className="w-20 shrink-0 font-mono text-sm text-dune">{u.code === "Track" ? "Track" : u.code}</span>
                    <span className="font-display text-2xl text-bone">{u.title}</span>
                  </span>
                  <span className="flex items-center gap-4 pl-24 sm:pl-0">
                    {u.paths?.length ? <span className="text-xs text-flame">Lessons</span> : null}
                    {u.credits ? <span className="text-xs text-ash">{u.credits} credits</span> : null}
                    <UnitMeter slug={u.slug} total={topicCount(u.slug)} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-10 text-xs text-ash">The last block on the timetable you gave was labelled 'Year 2, Semester II'; it is shown as Year 4, Semester II because it continues CMT 400. Progress is saved on this device and included in backups.</p>
    </div>
  );
}
