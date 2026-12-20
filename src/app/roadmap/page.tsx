import Link from "next/link";
import { GAMES } from "@/lib/games";
const Q = [
  { q: "Dec 2026", title: "Foundation", body: "Platform live. Nine boards playable: Chess, Go, Reversi, Sudoku, Minesweeper, 2048, Hanoi, Memory, Solitaire. Learn all the laws." },
  { q: "Q1 2027", title: "Fluency in the logic games", body: "Sudoku, Minesweeper, 2048, Hanoi and Reversi become instinct. Chess: legal fluency, basic tactics, king and pawn endings. C++ chess engine begins (bitboards, alpha-beta)." },
  { q: "Q2 2027", title: "Territory and language", body: "Go to 9x9 competence, then 13x13. Scrabble board ships with a Rust move generator (GADDAG) compiled to WASM. Nonograms and a Rust puzzle solver." },
  { q: "Q3 2027", title: "Hidden information", body: "Mahjong rules engine in Rust. Crosswords and Boggle. Python self-play experiments for Reversi and Go, as ML groundwork." },
  { q: "Q4 2027", title: "Mastery and polish", body: "Jigsaw, riddles, profiles and rating history. A final review: play each game against the strongest engine you built." },
];
export default function Roadmap() {
  return (
    <div className="mx-auto max-w-4xl px-5 pt-14">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-flame">The long walk</p>
      <h1 className="mt-3 text-5xl text-bone sm:text-6xl">Roadmap to the end of 2027</h1>
      <p className="mt-4 max-w-xl text-dune">Why these languages: TypeScript runs every board in the browser today. C++ and Rust build the strong engines (speed matters in search). Rust compiles to WASM so the same engine runs in the page. Python is for experiments, solvers and the machine-learning side.</p>
      <ol className="mt-12 space-y-8 border-l border-ridge pl-8">
        {Q.map((s) => (
          <li key={s.q} className="relative"><i className="absolute -left-[2.45rem] top-2 h-3 w-3 rounded-full bg-flame" />
            <p className="font-mono text-sm text-flame">{s.q}</p><h2 className="text-3xl text-bone">{s.title}</h2><p className="mt-1 text-dune">{s.body}</p></li>
        ))}
      </ol>
      <h2 className="mt-16 text-3xl text-bone">Every discipline, with its target</h2>
      <table className="mt-4 w-full text-left text-sm"><tbody>
        {GAMES.map((g) => <tr key={g.slug} className="border-t border-ridge"><td className="py-3"><Link href={`/games/${g.slug}`} className="text-bone hover:text-flame">{g.name}</Link></td><td className="text-dune">{g.playable ? "Playable" : "Planned"}</td><td className="font-mono text-xs text-ash">{g.due}</td><td className="hidden text-xs text-ash sm:table-cell">{g.engine}</td></tr>)}
      </tbody></table>
    </div>
  );
}
