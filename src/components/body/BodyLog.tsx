"use client";
import { useEffect, useState } from "react";
import { addDays, dayStr } from "@/lib/srs/scheduler";
import { logActivity } from "@/lib/store/api";
import { SPLIT, gymStreak, isRest, loadBody, saveBody, suggestion, weekCount, weekday, type Body, type Meal } from "@/lib/body/body";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOTS: Meal["slot"][] = ["breakfast", "lunch", "supper", "snack", "drink"];
const pill = "min-h-11 rounded-full border px-4 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame";

export default function BodyLog() {
  const today = dayStr();
  const [b, setB] = useState<Body | null>(null);
  const [what, setWhat] = useState("");
  const [meal, setMeal] = useState({ slot: "lunch" as Meal["slot"], what: "" });
  const [day, setDay] = useState(today);
  const [burst, setBurst] = useState(false);
  useEffect(() => { const x = loadBody(); setB(x); setWhat(suggestion(x)); }, []);
  if (!b) return <p className="text-dune">Loading…</p>;
  const put = (n: Body) => { setB(n); saveBody(n); };
  const checkedIn = !!b.gym[today];
  const streak = gymStreak(b, today), wk = weekCount(b, today);
  const mon = addDays(today, -((weekday(today) + 6) % 7));
  const meals = b.meals.filter((m) => m.date === day).sort((x, y) => x.time.localeCompare(y.time));
  const before = today < b.startDate;
  return (
    <div className="space-y-12">
      <section aria-labelledby="gym" className="space-y-5">
        <h2 id="gym" className="text-3xl text-bone">Gym</h2>
        {before && <p className="text-sand">The plan starts on Monday 4 January 2027. You can check in early; it just will not count toward the streak until then.</p>}
        <div className="grid gap-4 sm:grid-cols-[1.3fr_1fr]">
          <div className="relative overflow-hidden rounded-3xl border border-flame/60 bg-dusk p-6">
            <p className="text-sm text-dune">{isRest(b, today) ? "Today is a rest day" : "Today's session"}</p>
            <label htmlFor="what" className="sr-only">What you trained</label>
            <input id="what" value={checkedIn ? b.gym[today] : what} onChange={(e) => (checkedIn ? put({ ...b, gym: { ...b.gym, [today]: e.target.value } }) : setWhat(e.target.value))} className="mt-1 w-full bg-transparent font-display text-2xl text-bone outline-none focus:underline" />
            <button onClick={() => { if (checkedIn) { const g = { ...b.gym }; delete g[today]; put({ ...b, gym: g }); return; } put({ ...b, gym: { ...b.gym, [today]: what || "Trained" } }); void logActivity("gym", what || "Trained"); setBurst(true); setTimeout(() => setBurst(false), 1200); }}
              className={`mt-5 min-h-14 w-full rounded-2xl font-display text-2xl transition active:scale-[0.98] ${checkedIn ? "border border-flame bg-night text-flame" : "bg-flame text-night hover:brightness-110"}`}>
              {checkedIn ? "✓ Logged. Tap to undo" : "Yo, I hit the gym"}
            </button>
            {burst && <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-[spice_1.2s_ease-out] rounded-3xl bg-[radial-gradient(circle_at_50%_80%,rgba(224,122,46,0.55),transparent_60%)]" />}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-ridge p-4"><p className="text-sm text-dune">Streak</p><p className="font-display text-4xl text-bone">{streak}</p><p className="text-xs text-ash">training days; rest days do not break it</p></div>
            <div className="rounded-2xl border border-ridge p-4"><p className="text-sm text-dune">This week</p><p className="font-display text-4xl text-bone">{wk.done}<span className="text-xl text-dune">/{wk.planned}</span></p><p className="text-xs text-ash">sessions, Monday to Sunday</p></div>
            <div className="col-span-2 flex justify-between gap-1">
              {Array.from({ length: 7 }, (_, i) => addDays(mon, i)).map((d) => (
                <div key={d} className={`flex h-14 flex-1 flex-col items-center justify-center rounded-xl text-xs ${b.gym[d] ? "bg-flame text-night" : isRest(b, d) ? "bg-ridge/40 text-ash" : "bg-dusk text-sand"} ${d === today ? "ring-2 ring-bone" : ""}`}>
                  <span>{DAYS[weekday(d)]}</span><span aria-label={b.gym[d] ? "trained" : isRest(b, d) ? "rest" : "not yet"}>{b.gym[d] ? "●" : isRest(b, d) ? "z" : "○"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <fieldset>
          <legend className="text-sm text-dune">Rest days (Thursday is your free day by default; pick any)</legend>
          <div className="mt-2 flex flex-wrap gap-2">{DAYS.map((d, i) => <button key={d} aria-pressed={b.restDays.includes(i)} onClick={() => put({ ...b, restDays: b.restDays.includes(i) ? b.restDays.filter((x) => x !== i) : [...b.restDays, i] })} className={`${pill} ${b.restDays.includes(i) ? "border-flame bg-flame text-night" : "border-ridge bg-dusk text-sand"}`}>{d}</button>)}</div>
        </fieldset>
        <details className="rounded-2xl border border-ridge p-4 text-sm text-sand"><summary className="cursor-pointer text-dune">The rotation the suggestion follows</summary><ol className="mt-2 list-inside list-decimal space-y-1">{SPLIT.map((s) => <li key={s}>{s}</li>)}</ol><p className="mt-2 text-ash">A starting point, not a prescription. If you have a coach or a programme, type what you actually did instead.</p></details>
      </section>

      <section aria-labelledby="food" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="food" className="text-3xl text-bone">What I ate</h2>
          <div className="flex items-center gap-2"><button className={`${pill} border-ridge bg-dusk text-sand`} onClick={() => setDay(addDays(day, -1))} aria-label="Previous day">←</button><span className="text-sm text-dune">{day === today ? "Today" : day}</span><button className={`${pill} border-ridge bg-dusk text-sand`} disabled={day >= today} onClick={() => setDay(addDays(day, 1))} aria-label="Next day">→</button></div>
        </div>
        <p className="text-sm text-ash">A plain record of what you had. No calories, no scores.</p>
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!meal.what.trim()) return; const now = new Date(); put({ ...b, meals: [...b.meals, { id: `${Date.now()}`, date: day, time: day === today ? now.toTimeString().slice(0, 5) : "12:00", slot: meal.slot, what: meal.what.trim() }] }); setMeal({ ...meal, what: "" }); }}>
          <label htmlFor="slot" className="sr-only">Meal</label>
          <select id="slot" value={meal.slot} onChange={(e) => setMeal({ ...meal, slot: e.target.value as Meal["slot"] })} className="min-h-11 rounded-full border border-ridge bg-dusk px-3 capitalize text-sand">{SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          <label htmlFor="food-what" className="sr-only">What you had</label>
          <input id="food-what" value={meal.what} onChange={(e) => setMeal({ ...meal, what: e.target.value })} placeholder="ugali, sukuma, beef stew" className="min-h-11 flex-1 rounded-full border border-ridge bg-dusk px-4 text-sand focus:border-flame focus:outline-none" />
          <button className={`${pill} border-flame bg-flame text-night`}>Add</button>
        </form>
        {meals.length ? <ul className="divide-y divide-ridge rounded-2xl border border-ridge">{meals.map((m) => (
          <li key={m.id} className="flex items-center gap-3 px-4 py-3"><span className="w-12 font-mono text-xs text-ash">{m.time}</span><span className="w-20 text-sm capitalize text-dune">{m.slot}</span><span className="flex-1 text-sand">{m.what}</span>
            <button aria-label={`Remove ${m.what}`} onClick={() => put({ ...b, meals: b.meals.filter((x) => x.id !== m.id) })} className="h-11 w-11 rounded-full text-ash hover:text-flame">×</button></li>
        ))}</ul> : <p className="text-dune">Nothing logged for this day.</p>}
      </section>
    </div>
  );
}
