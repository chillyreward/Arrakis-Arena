"use client";
import { useRef, useState } from "react";
import { WORDS, type Level } from "@/lib/french/data";
import { VERBS } from "@/lib/french/verbs";
import { exportJson, isKnown, liveStreak, ranks, type Progress } from "@/lib/french/srs";
import { Bar, Big } from "./shared";

export default function ProgressView({ p, replace }: { p: Progress; replace: (t: string) => boolean }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const r = ranks(p.xp);
  const lv: Level[] = ["A1", "A2", "B1"];
  const weak = VERBS.map((v) => ({ v, s: p.verbs[v.inf] })).filter((x) => x.s && x.s.bad > 0).sort((a, b) => b.s!.bad - a.s!.bad).slice(0, 5);

  const download = () => {
    const blob = new Blob([exportJson(p)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "arrakis-french-progress.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  const upload = async (f?: File) => { if (!f) return; setMsg(replace(await f.text()) ? "Progress restored." : "That file is not an Arrakis French export."); };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Rank", `${r.name} · ${r.level}`], ["XP", String(p.xp)], ["Streak", `${liveStreak(p)} ${liveStreak(p) === 1 ? "day" : "days"}`], ["Best streak", String(p.best)]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-ridge bg-dusk p-4"><p className="font-mono text-[10px] uppercase tracking-widest text-ash">{k}</p><p className="mt-1 font-display text-2xl text-bone">{v}</p></div>
        ))}
      </div>
      {r.next && <div><p className="mb-2 text-sm text-dune">{r.next - p.xp} XP to the next rank</p><Bar value={p.xp} max={r.next} label="XP to next rank" /></div>}

      <section className="rounded-3xl border border-ridge bg-dusk p-5">
        <h3 className="font-display text-2xl text-bone">Words held</h3>
        <p className="text-sm text-dune">A word counts once you can hold it for six days or more.</p>
        <div className="mt-4 space-y-3">
          {lv.map((l) => { const all = WORDS.filter((w) => w.level === l); const known = all.filter((w) => isKnown(p.cards[w.id])).length; const seen = all.filter((w) => p.cards[w.id]).length; return (
            <div key={l}><div className="mb-1 flex justify-between text-sm"><span className="text-bone">{l}</span><span className="text-dune">{known} held · {seen} met · {all.length} total</span></div><Bar value={known} max={all.length} label={`${l} words held`} /></div>
          ); })}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-ridge bg-dusk p-5"><h3 className="font-display text-2xl text-bone">Le or la</h3><p className="mt-2 text-dune">{p.gender.ok} right · {p.gender.bad} missed · best round {p.gender.best}</p></div>
        <div className="rounded-3xl border border-ridge bg-dusk p-5"><h3 className="font-display text-2xl text-bone">Verbs to revisit</h3>
          {weak.length === 0 ? <p className="mt-2 text-dune">None yet.</p> : <ul className="mt-2 text-dune">{weak.map((x) => <li key={x.v.inf}><span className="text-bone">{x.v.inf}</span> · {x.s!.bad} missed</li>)}</ul>}
        </div>
      </section>

      <section className="rounded-3xl border border-ridge bg-dusk p-5">
        <h3 className="font-display text-2xl text-bone">Your progress</h3>
        <p className="text-sm text-dune">Saved on this device only. Export it to move to another phone or keep a backup.</p>
        <div className="mt-4 flex flex-wrap gap-3"><Big onClick={download}>Export</Big><Big onClick={() => file.current?.click()}>Import</Big>
          <input ref={file} type="file" accept="application/json" hidden onChange={(e) => upload(e.target.files?.[0])} /></div>
        {msg && <p role="status" className="mt-3 text-sm text-flame">{msg}</p>}
      </section>
    </div>
  );
}
