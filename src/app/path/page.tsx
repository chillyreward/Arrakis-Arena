import Link from "next/link";
import { ALL_PATHS } from "@/lib/teach/paths";

export const metadata = { title: "Paths" };
const GROUPS: { title: string; blurb: string; ids: string[] }[] = [
  { title: "Games and languages", blurb: "Learn by doing, with a correction for every mistake.", ids: ["chess", "french"] },
  { title: "Machines that learn and move", blurb: "Research-level foundations, with labs you can break.", ids: ["ml", "nn", "robotics", "quantum"] },
  { title: "The degree", blurb: "Core units of the School, taught as lessons.", ids: ["dsa", "os", "sql", "web", "java"] },
  { title: "Read the code", blurb: "How this very app works, taught from its own source.", ids: ["codelab"] },
];
export default function PathsIndex() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="font-display text-4xl text-bone">Paths</h1>
      <p className="mt-2 max-w-2xl text-dune">Each Path is a short run of lessons: a little reading, then questions, then more. Wrong answers go to your mistakes deck so they come back.</p>
      {GROUPS.map((g) => (
        <section key={g.title} className="mt-10" aria-labelledby={`g-${g.ids[0]}`}>
          <h2 id={`g-${g.ids[0]}`} className="font-display text-2xl text-flame">{g.title}</h2>
          <p className="text-sm text-ash">{g.blurb}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {g.ids.map((id) => ALL_PATHS.find((p) => p.id === id)).filter(Boolean).map((p) => (
              <li key={p!.id}>
                <Link href={`/path/${p!.id}`} className="block min-h-24 rounded-2xl border border-ridge bg-dusk p-5 transition hover:border-flame focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame">
                  <span className="font-display text-xl text-bone">{p!.name}</span>
                  <span className="mt-1 block text-sm text-dune">{p!.tagline}</span>
                  <span className="mt-2 block text-xs text-ash">{p!.lessons.length} lessons</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
