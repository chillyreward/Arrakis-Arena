import Link from "next/link";
import ScoreBoard from "@/components/school/ScoreBoard";
export const metadata = { title: "Scoreboard" };
export default function Scores() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <Link href="/school" className="text-sm text-dune hover:text-flame">← School</Link>
      <h1 className="mt-4 text-5xl text-bone">Scoreboard</h1>
      <p className="mt-2 max-w-2xl text-dune">Type each unit's final percentage. If you took a unit in a different semester from the timetable, change its semester and it moves. Means, GPA and your class update as you type.</p>
      <div className="mt-8"><ScoreBoard /></div>
    </div>
  );
}
