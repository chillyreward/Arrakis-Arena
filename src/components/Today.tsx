"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { db } from "@/lib/store/db";
import { addDays, dayStr, isDue } from "@/lib/srs/scheduler";
import { doneLessons } from "@/lib/store/api";
import { ALL_PATHS, nextLesson } from "@/lib/teach/paths";
import { daysSinceBackup } from "@/lib/store/backup";
import { themeFor } from "@/lib/diary/themes";
import { rankFor } from "@/lib/ranks";
import { gymStreak, isRest, loadBody } from "@/lib/body/body";
import { quarterFor } from "@/lib/campaign";

interface S { gym: string; streak: number; due: number; done: Record<string, { stars: number }>; diaryToday: boolean; backupDays: number | null }

export default function Today() {
  const [s, setS] = useState<S | null>(null);
  useEffect(() => {
    (async () => {
      const [acts, diary, cards, done, backupDays] = await Promise.all([db().activity.toArray(), db().diary.toArray(), db().cards.toArray(), doneLessons(), daysSinceBackup()]);
      const days = new Set([...acts.map((a) => a.date), ...diary.map((d) => d.date)]);
      const t = dayStr(); let d = days.has(t) ? t : addDays(t, -1), streak = 0;
      while (days.has(d)) { streak++; d = addDays(d, -1); }
      const b = loadBody(); const gym = b.gym[t] ? `Logged: ${b.gym[t]}` : isRest(b, t) ? "Rest day" : `Not yet · streak ${gymStreak(b, t)}`;
      setS({ gym, streak, due: cards.filter((c) => isDue(c)).length, done, diaryToday: diary.some((x) => x.date === t), backupDays });
    })().catch(() => setS({ gym: "", streak: 0, due: 0, done: {}, diaryToday: false, backupDays: null }));
  }, []);
  const theme = themeFor(dayStr());
  const total = s ? Object.keys(s.done).length : 0;
  const rank = rankFor(total);
  // Paths you have started come first, then a few to begin with; the rest live on /path.
  const started = s ? ALL_PATHS.filter((p) => p.lessons.some((l) => s.done[l.id])) : [];
  const starters = ["chess", "french", "nn", "dsa"].map((id) => ALL_PATHS.find((p) => p.id === id)!).filter((p) => !started.includes(p));
  const shown = [...started, ...starters].slice(0, 5);
  return (
    <section id="today" className="mx-auto max-w-6xl scroll-mt-16 px-5 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-4xl text-bone sm:text-5xl">Today</h2>
        <p className="text-dune">{s ? `${rank.name} · ${total} lessons done` : " "}</p>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          {shown.map((p) => {
            const nl = s ? nextLesson(p, s.done) : null;
            const doneN = s ? p.lessons.filter((l) => s.done[l.id]).length : 0;
            return (
              <Link key={p.id} href={nl ? `/path/${p.id}/${nl.id}` : `/path/${p.id}`} className="group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-flame/50 bg-dusk px-5 py-4 transition hover:border-flame">
                <span>
                  <span className="block font-display text-3xl text-bone group-hover:text-flame">{p.name}</span>
                  <span className="block text-sm text-dune">{nl ? `Next: ${nl.title}` : s ? "Path complete" : p.tagline}</span>
                </span>
                <span className="text-right text-sm text-dune">{doneN} of {p.lessons.length}<span className="mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-ridge"><span className="block h-full bg-flame" style={{ width: `${(doneN / p.lessons.length) * 100}%` }} /></span></span>
              </Link>
            );
          })}
          <Link href="/path" className="block rounded-2xl border border-ridge px-5 py-3 text-sm text-dune hover:border-flame hover:text-bone">All {ALL_PATHS.length} Paths: games, French, Spanish, neural networks, data structures, operating systems, SQL, the web, Java, quantum, robotics, the Code Lab</Link>
          <Link href="/french" className="block rounded-2xl border border-ridge px-5 py-3 text-sm text-dune hover:border-flame hover:text-bone">French drills: spaced repetition, conjugation, dictation, le or la</Link>
        </div>
        <div className="space-y-3">
          <Link href="/school" className="block rounded-2xl border border-flame/50 bg-dusk px-5 py-4 hover:border-flame"><span className="block text-sm text-dune">School</span><span className="font-display text-2xl text-bone">Every unit of the degree, with books, channels, coursework and projects</span></Link>
          <Link href="/campaign" className="block rounded-2xl border border-ridge bg-dusk px-5 py-4 hover:border-flame"><span className="block text-sm text-dune">Campaign · {quarterFor(dayStr()).label}</span><span className="font-display text-2xl text-bone">{quarterFor(dayStr()).title}</span></Link>
          <Link href="/body" className="block rounded-2xl border border-ridge bg-dusk px-5 py-4 hover:border-flame"><span className="block text-sm text-dune">Gym and food</span><span className="font-display text-2xl text-bone">{s ? s.gym : "…"}</span></Link>
          <Link href="/drills" className="block rounded-2xl border border-ridge bg-dusk px-5 py-4 hover:border-flame"><span className="block text-sm text-dune">Never forget · cards due</span><span className="font-display text-3xl text-bone">{s ? s.due : "…"} {s?.due === 1 ? "card" : "cards"}</span></Link>
          <Link href="/diary" className="block rounded-2xl border border-ridge bg-dusk px-5 py-4 hover:border-flame"><span className="block text-sm text-dune">Diary · {theme.title}</span><span className="font-display text-2xl text-bone">{s?.diaryToday ? "Today's entry is written" : "Write today's entry"}</span></Link>
          <div className="rounded-2xl border border-ridge px-5 py-4"><span className="block text-sm text-dune">Streak</span><span className="font-display text-3xl text-bone">{s ? s.streak : "…"} {s?.streak === 1 ? "day" : "days"}</span></div>
          {s && (s.backupDays === null || s.backupDays > 14) && total > 0 && <Link href="/backup" className="block rounded-2xl border border-[#D9534F]/50 px-5 py-3 text-sm text-sand hover:border-[#D9534F]">{s.backupDays === null ? "You have not made a backup yet." : "Your last backup is over two weeks old."} Save one.</Link>}
        </div>
      </div>
    </section>
  );
}
