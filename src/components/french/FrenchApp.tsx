"use client";
import { useState } from "react";
import { useProgress, Bar } from "./shared";
import { dueCount, liveStreak, ranks, unlocked } from "@/lib/french/srs";
import Duel from "./Duel";
import Conjugate from "./Conjugate";
import Gender from "./Gender";
import Listen from "./Listen";
import Build from "./Build";
import ProgressView from "./Progress";

type Mode = "home" | "duel" | "verbs" | "gender" | "listen" | "build" | "progress";

const MODES: { id: Exclude<Mode, "home" | "progress">; name: string; line: string; dune: string }[] = [
  { id: "duel", name: "Daily duel", line: "Review what is due, meet new words. Three wounds and the round is lost.", dune: "Fremen training: repetition until it is instinct." },
  { id: "verbs", name: "Conjugation drill", line: "Type the right form. Weak verbs return more often.", dune: "The Mentat's drill: compute it cleanly." },
  { id: "listen", name: "The Voice", line: "Listen, then write what you heard. Words and whole sentences.", dune: "Bene Gesserit: hear what is actually said." },
  { id: "gender", name: "Le or la", line: "Sixty seconds. Gender by reflex, not by rule.", dune: "Speed of the knife fight." },
  { id: "build", name: "Build the sentence", line: "Put the loose words in order.", dune: "Structure, the way a sietch is laid out." },
];

export default function FrenchApp() {
  const { p, update, replace } = useProgress();
  const [mode, setModeRaw] = useState<Mode>("home");
  const setMode = (m: Mode) => { setModeRaw(m); if (typeof window !== "undefined") window.scrollTo({ top: 0 }); };
  if (!p) return <div className="h-64 animate-pulse rounded-3xl bg-dusk" aria-label="Loading" />;
  const back = () => setMode("home");
  const r = ranks(p.xp);
  const due = dueCount(p);
  const props = { p, update, onBack: back };

  if (mode !== "home") {
    return (
      <div>
        <button onClick={back} className="mb-4 text-sm text-dune hover:text-flame">← Back to training</button>
        {mode === "duel" && <Duel {...props} />}
        {mode === "verbs" && <Conjugate {...props} />}
        {mode === "gender" && <Gender {...props} />}
        {mode === "listen" && <Listen {...props} />}
        {mode === "build" && <Build {...props} />}
        {mode === "progress" && <ProgressView p={p} replace={replace} />}
      </div>
    );
  }
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded-2xl border border-ridge bg-dusk p-4"><p className="font-mono text-[10px] uppercase tracking-widest text-ash">Rank</p><p className="font-display text-2xl text-bone">{r.name}</p><p className="text-sm text-dune">{unlocked(p.xp).join(" · ")} unlocked</p></div>
        <div className="rounded-2xl border border-ridge bg-dusk p-4"><p className="font-mono text-[10px] uppercase tracking-widest text-ash">Streak</p><p className="font-display text-2xl text-bone">{liveStreak(p)} {liveStreak(p) === 1 ? "day" : "days"}</p><p className="text-sm text-dune">{p.xp} XP</p></div>
        <div className="rounded-2xl border border-ridge bg-dusk p-4"><p className="font-mono text-[10px] uppercase tracking-widest text-ash">Due today</p><p className="font-display text-2xl text-bone">{due} {due === 1 ? "card" : "cards"}</p>{r.next ? <div className="mt-2"><Bar value={p.xp} max={r.next} label="XP to next rank" /></div> : <p className="text-sm text-dune">Top rank</p>}</div>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {MODES.map((m, i) => (
          <li key={m.id} className={i === 0 ? "sm:col-span-2" : ""}>
            <button onClick={() => setMode(m.id)} className={`group w-full rounded-3xl border p-5 text-left transition hover:border-flame ${i === 0 ? "border-flame/60 bg-gradient-to-br from-spice/20 to-dusk" : "border-ridge bg-dusk"}`}>
              <span className="font-display text-3xl text-bone group-hover:text-flame">{m.name}</span>
              <span className="mt-1 block text-sand">{m.line}</span>
              <span className="mt-2 block text-sm italic text-ash">{m.dune}</span>
            </button>
          </li>
        ))}
        <li><button onClick={() => setMode("progress")} className="w-full rounded-3xl border border-ridge bg-dusk p-5 text-left transition hover:border-flame"><span className="font-display text-3xl text-bone">Progress</span><span className="mt-1 block text-sand">Words held, weak verbs, export and import.</span></button></li>
      </ul>
    </div>
  );
}
