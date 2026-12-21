"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { db, type ActivityRow, type DiaryRow } from "@/lib/store/db";
import { dayStr, addDays } from "@/lib/srs/scheduler";
import { dailyPrompt, themeFor, weekDays } from "@/lib/diary/themes";
import { buildReport, diaryMarkdown, reportMarkdown } from "@/lib/diary/report";
import DiaryHero from "./DiaryHero";
import { loadBody } from "@/lib/body/body";

type Tab = "entry" | "week" | "timeline" | "calendar";
const MOODS = ["😞", "😕", "😐", "🙂", "😄"];
const btn = "min-h-11 rounded-full border px-4 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame";
const on = `${btn} border-flame bg-flame text-night`, off = `${btn} border-ridge bg-dusk text-sand hover:border-flame`;

const blank = (date: string): DiaryRow => ({ date, best: "", hard: "", learned: "", mood: 0, prompt: dailyPrompt(date), answer: "", updatedAt: 0 });
const download = (name: string, text: string, type = "text/markdown") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); URL.revokeObjectURL(a.href); };

export default function Diary() {
  const today = dayStr();
  const [tab, setTab] = useState<Tab>("entry");
  const [date, setDate] = useState(today);
  const [rows, setRows] = useState<DiaryRow[]>([]);
  const [acts, setActs] = useState<ActivityRow[]>([]);
  const [entry, setEntry] = useState<DiaryRow>(blank(today));
  const [saved, setSaved] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const load = useCallback(async () => { setRows(await db().diary.toArray()); setActs(await db().activity.toArray()); }, []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { db().diary.get(date).then((r) => setEntry(r ?? blank(date))); setSaved(""); }, [date]);

  const edit = (patch: Partial<DiaryRow>) => {
    const next = { ...entry, ...patch, updatedAt: Date.now() };
    setEntry(next); setSaved("Saving…");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => { await db().diary.put(next); setSaved("Saved on this device"); void load(); }, 500);
  };

  const theme = themeFor(date);
  const dayActs = acts.filter((a) => a.date === date);
  const [gym, setGym] = useState<string | undefined>();
  useEffect(() => { setGym(loadBody().gym[date]); }, [date]);
  const report = useMemo(() => buildReport(date, acts, rows), [date, acts, rows]);

  return (
    <div className="mx-auto max-w-3xl px-5 pb-20 pt-10 print:text-black">
      <div className="print:hidden"><DiaryHero title="Diary" sub={`${new Date(date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} · two minutes a day, only on this device`} moods={Array.from({ length: 14 }, (_, i) => rows.find((r) => r.date === addDays(today, i - 13))?.mood ?? 0)} /></div>
      <h1 className="hidden text-5xl print:block print:text-black">Diary</h1>
      <div className="mt-6 flex flex-wrap gap-2 print:hidden" role="tablist">
        {([["entry", "Today"], ["week", "Week report"], ["timeline", "Timeline"], ["calendar", "Calendar"]] as [Tab, string][]).map(([t, l]) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? on : off} onClick={() => setTab(t)}>{l}</button>)}
      </div>

      {tab === "entry" && (
        <section key={date} className="mt-8 space-y-6">
          <div className="rise rounded-2xl border border-ridge bg-gradient-to-br from-dusk to-night p-5">
            <p className="text-sm text-dune">{date === today ? "Today" : date} · week {theme.week || "before the start"}</p>
            <h2 className="mt-1 text-3xl text-bone">{theme.title}</h2>
            <p className="mt-1 text-sand">{theme.question}</p>
          </div>
          <div className="rise" style={{ animationDelay: "0.08s" }}>
            <h3 className="text-xl text-bone">What I did</h3>
            {dayActs.length || gym ? <ul className="mt-3 flex flex-wrap gap-2">{gym && <li className="rounded-full bg-flame px-3 py-1 text-sm text-night">Gym: {gym}</li>}{dayActs.filter((a) => a.kind !== "gym").map((a, i) => <li key={i} className="rise rounded-full border border-ridge bg-dusk px-3 py-1 text-sm text-sand" style={{ animationDelay: `${0.1 + i * 0.04}s` }}>{a.kind === "lesson" ? "Lesson · " : a.kind === "drill" ? "Drills · " : a.kind === "game" ? "Game · " : ""}{a.label}</li>)}</ul> : <p className="mt-1 text-dune">Nothing logged yet. Finish a lesson or a game and it appears here.</p>}
          </div>
          <fieldset className="rise" style={{ animationDelay: "0.14s" }}><legend className="text-lg text-bone">How was the day?</legend>
            <div className="mt-2 flex gap-2">{MOODS.map((m, i) => <button key={i} aria-pressed={entry.mood === i + 1} aria-label={`Mood ${i + 1} of 5`} onClick={() => edit({ mood: entry.mood === i + 1 ? 0 : i + 1 })} className={`h-12 w-12 rounded-full border text-2xl transition ${entry.mood === i + 1 ? "animate-[pop_0.35s_ease-out] border-flame bg-flame/25" : "border-ridge bg-dusk opacity-70 hover:opacity-100"}`}>{m}</button>)}</div>
          </fieldset>
          {([["Best moment", "best"], ["Hardest part", "hard"], ["What I learned", "learned"]] as const).map(([l, k], i) => <div key={k} className="rise" style={{ animationDelay: `${0.2 + i * 0.06}s` }}><Field label={l} v={entry[k]} on={(v) => edit({ [k]: v })} /></div>)}
          <div className="rise rounded-2xl border-l-4 border-flame bg-dusk/60 p-4" style={{ animationDelay: "0.38s" }}><Field label={entry.prompt} v={entry.answer} on={(v) => edit({ answer: v })} /></div>
          <p className="flex h-6 items-center gap-2 text-sm text-dune" aria-live="polite">{saved === "Saved on this device" && <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path d="M3 10.5 8 15 17 5" fill="none" stroke="#e07a2e" strokeWidth="2.5" pathLength={1} strokeDasharray="1" style={{ animation: "ink 0.5s ease-out both" }} /></svg>}{saved}</p>
        </section>
      )}

      {tab === "week" && (
        <section className="mt-8">
          <div className="flex items-center justify-between gap-2 print:hidden">
            <button className={off} onClick={() => setDate(addDays(date, -7))}>← Previous</button>
            <span className="text-sm text-dune">{report.start} to {report.end}</span>
            <button className={off} onClick={() => setDate(addDays(date, 7))}>Next →</button>
          </div>
          <article className="mt-6 rounded-2xl border border-ridge bg-dusk p-6 print:border-0 print:bg-white">
            <h2 className="text-3xl text-bone print:text-black">Week {report.theme.week}: {report.theme.title}</h2>
            <p className="mt-1 italic text-dune">{report.theme.question}</p>
            <p className="mt-4 text-sand">Active on <strong>{report.daysActive}</strong> of 7 days. Diary entries: <strong>{report.entries}</strong>.{report.moodAvg ? ` Average mood ${report.moodAvg} of 5.` : ""}</p>
            {Object.keys(report.byKind).length ? <ul className="mt-3 list-inside list-disc text-sand">{Object.entries(report.byKind).map(([k, n]) => <li key={k}>{n} {k === "lesson" ? "lessons finished" : k === "drill" ? "drill cards" : k === "game" ? "games" : k}</li>)}</ul> : <p className="mt-3 text-dune">Nothing logged this week.</p>}
            {report.labels.length > 0 && <p className="mt-3 text-sand">Worked on: {report.labels.join(", ")}.</p>}
            {report.bests.length > 0 && <><h3 className="mt-5 text-xl text-bone print:text-black">Best moments</h3><ul className="list-inside list-disc text-sand">{report.bests.map((b, i) => <li key={i}>{b}</li>)}</ul></>}
            {report.hards.length > 0 && <><h3 className="mt-5 text-xl text-bone print:text-black">Hard parts</h3><ul className="list-inside list-disc text-sand">{report.hards.map((b, i) => <li key={i}>{b}</li>)}</ul></>}
          </article>
          <div className="mt-4 flex flex-wrap gap-2 print:hidden">
            <button className={off} onClick={() => download(`week-${report.start}.md`, reportMarkdown(report))}>Download Markdown</button>
            <button className={off} onClick={() => window.print()}>Save as PDF</button>
          </div>
        </section>
      )}

      {tab === "timeline" && <Timeline rows={rows} acts={acts} open={(d) => { setDate(d); setTab("entry"); }} />}
      {tab === "calendar" && <Calendar rows={rows} acts={acts} date={date} pick={(d) => { setDate(d); setTab("entry"); }} />}

      <div className="mt-12 flex flex-wrap gap-2 border-t border-ridge pt-6 print:hidden">
        <button className={off} onClick={() => download("arrakis-diary.md", diaryMarkdown(rows))}>Export all as Markdown</button>
        <button className={off} onClick={() => window.print()}>Print or save as PDF</button>
      </div>
    </div>
  );
}

function Field({ label, v, on: set }: { label: string; v: string; on: (v: string) => void }) {
  const id = label.replace(/\W+/g, "-");
  return <div><label htmlFor={id} className="block text-lg text-bone">{label}</label><textarea id={id} value={v} onChange={(e) => set(e.target.value)} rows={2} className="mt-1 w-full rounded-xl border border-ridge bg-night/60 p-3 text-base text-sand transition focus:border-flame focus:bg-dusk focus:outline-none" /></div>;
}

function Timeline({ rows, acts, open }: { rows: DiaryRow[]; acts: ActivityRow[]; open: (d: string) => void }) {
  const [q, setQ] = useState(""); const [mood, setMood] = useState(0);
  const list = useMemo(() => [...rows].sort((a, b) => b.date.localeCompare(a.date)).filter((r) => (!mood || r.mood === mood) && (!q || [r.best, r.hard, r.learned, r.answer, r.date].join(" ").toLowerCase().includes(q.toLowerCase()))), [rows, q, mood]);
  return (
    <section className="mt-8">
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="q">Search the diary</label>
        <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-h-11 flex-1 rounded-full border border-ridge bg-dusk px-4 text-sand focus:border-flame focus:outline-none" />
        <select aria-label="Filter by mood" value={mood} onChange={(e) => setMood(Number(e.target.value))} className="min-h-11 rounded-full border border-ridge bg-dusk px-3 text-sand"><option value={0}>Any mood</option>{MOODS.map((m, i) => <option key={i} value={i + 1}>{m} {i + 1}</option>)}</select>
      </div>
      {list.length === 0 ? <p className="mt-6 text-dune">{rows.length ? "No entries match." : "No entries yet. Write the first one today."}</p> : (
        <ol className="mt-6 space-y-3 border-l-2 border-sand/30 pl-5">
          {list.map((r) => <li key={r.date}><button onClick={() => open(r.date)} className="block w-full rounded-xl border border-ridge bg-dusk p-4 text-left hover:border-flame"><span className="text-sm text-dune">{r.date} {r.mood ? MOODS[r.mood - 1] : ""} · {acts.filter((a) => a.date === r.date).length} logged</span><span className="mt-1 block text-sand">{r.best || r.learned || r.answer || r.hard || "(empty)"}</span></button></li>)}
        </ol>
      )}
    </section>
  );
}

function Calendar({ rows, acts, date, pick }: { rows: DiaryRow[]; acts: ActivityRow[]; date: string; pick: (d: string) => void }) {
  const [month, setMonth] = useState(date.slice(0, 7));
  const first = month + "-01";
  const start = weekDays(first)[0];
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const shift = (n: number) => { const d = new Date(first + "T12:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); setMonth(d.toISOString().slice(0, 7)); };
  const has = new Set(rows.map((r) => r.date)), act = new Set(acts.map((a) => a.date));
  return (
    <section className="mt-8">
      <div className="flex items-center justify-between"><button className={off} onClick={() => shift(-1)} aria-label="Previous month">←</button><h2 className="text-2xl text-bone">{new Date(first + "T12:00:00Z").toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "UTC" })}</h2><button className={off} onClick={() => shift(1)} aria-label="Next month">→</button></div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs text-dune">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d) => <button key={d} onClick={() => pick(d)} aria-label={`${d}${has.has(d) ? ", has an entry" : ""}${act.has(d) ? ", practised" : ""}`} className={`relative aspect-square min-h-11 rounded-lg border text-sm ${d.slice(0, 7) !== month ? "border-transparent text-ash/60" : "border-ridge bg-dusk text-sand"} ${d === dayStr() ? "ring-2 ring-flame" : ""}`}>{Number(d.slice(8))}{(has.has(d) || act.has(d)) && <i className={`absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full ${has.has(d) ? "bg-flame" : "bg-fremen"}`} />}</button>)}
      </div>
      <p className="mt-3 text-xs text-dune">Orange dot: a diary entry. Blue dot: practice without an entry.</p>
    </section>
  );
}
