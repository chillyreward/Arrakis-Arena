"use client";
import { useEffect, useMemo, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { botMove, goRules } from "@/lib/games/go";
import type { TierId } from "@/lib/levels/tiers";

const BOT: Record<TierId, { noise: number; careful: boolean; random?: boolean; handicap: number }> = {
  pyon: { noise: 1, careful: false, random: true, handicap: 0 }, fremen: { noise: 6, careful: false, handicap: 0 },
  fedaykin: { noise: 1.5, careful: false, handicap: 0 }, sardaukar: { noise: 0.5, careful: true, handicap: 0 },
  kwisatz: { noise: 0.2, careful: true, handicap: 2 },
};
const SIZES = [9, 13, 19];
export default function Go() {
  const [tier, setTier] = useTier("go");
  const [N, setN] = useState(9);
  const R = useMemo(() => goRules(N), [N]);
  const start = () => {
    const b = Array(N * N).fill(0);
    // Kwisatz: White starts with stones on two opposite star points
    if (BOT[tier].handicap) { const st = R.stars(); b[st[0]] = -1; b[st[st.length - 1]] = -1; }
    return b;
  };
  const [b, setB] = useState<number[]>(() => Array(81).fill(0));
  const [prev, setPrev] = useState<string | null>(null);
  const [turn, setTurn] = useState(1);
  const [caps, setCaps] = useState({ b: 0, w: 0 });
  const [passes, setPasses] = useState(0);
  const [msg, setMsg] = useState("Your move (black).");
  const reset = () => { setB(start()); setPrev(null); setTurn(1); setCaps({ b: 0, w: 0 }); setPasses(0); setMsg("Your move (black)."); };
  useEffect(reset, [N, tier]); // eslint-disable-line react-hooks/exhaustive-deps
  const over = passes >= 2;
  const humanPlay = (i: number) => {
    if (turn !== 1 || over || b.length !== N * N) return;
    const r = R.play(b, i, 1, prev);
    if (!r) { setMsg(b[i] ? "That point is taken." : "Illegal: that stone would have no liberties, or it retakes a ko at once."); return; }
    setPrev(b.join()); setB(r.board); setCaps((c) => ({ ...c, b: c.b + r.cap })); setPasses(0); setTurn(-1); setMsg("Bot thinking…");
  };
  const pass = () => { if (turn !== 1 || over) return; setPasses((p) => p + 1); setTurn(-1); setMsg("You passed."); };
  useEffect(() => {
    if (turn !== -1 || over) return;
    const t = setTimeout(() => {
      const sc = R.score(b);
      const best = botMove(R, b, prev, BOT[tier]);
      const wantPass = passes >= 1 && sc.wh > sc.bl;
      if (!best || wantPass) { setPasses((p) => p + 1); setMsg("Bot passed."); setTurn(1); return; }
      setPrev(b.join()); setB(best.r.board); setCaps((c) => ({ ...c, w: c.w + best.r.cap })); setPasses(0); setTurn(1); setMsg("Your move.");
    }, N > 13 ? 150 : 400);
    return () => clearTimeout(t);
  }, [turn, over]); // eslint-disable-line react-hooks/exhaustive-deps
  const sc = R.score(b);
  const stars = new Set(R.stars());
  return (
    <Panel>
      <LevelPicker game="go" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Board size">{SIZES.map((n) => <Btn key={n} active={N === n} onClick={() => setN(n)}>{n} × {n}</Btn>)}</div>
      <div className="flex flex-wrap justify-center gap-3"><Stat k="Black (you)" v={`${sc.bl} · ${caps.b} caps`} /><Stat k="White + 6.5" v={`${sc.wh} · ${caps.w} caps`} /></div>
      <div className="flex gap-2"><Btn onClick={pass}>Pass</Btn><Btn onClick={reset}>New game</Btn></div>
      <div className="relative rounded-xl bg-[#c9a36a] p-2 shadow-inner sm:p-3">
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${N}, 1fr)`, gridTemplateRows: `repeat(${N}, 1fr)`, width: "min(84vw, 560px)", height: "min(84vw, 560px)" }}>
          {b.length === N * N && b.map((v, i) => (
            <button key={i} onClick={() => humanPlay(i)} aria-label={`point ${i % N + 1},${Math.floor(i / N) + 1}${v === 1 ? " black" : v === -1 ? " white" : ""}`} className="relative flex h-full w-full items-center justify-center">
              <span className="absolute left-0 right-0 top-1/2 h-px bg-night/70" style={{ left: i % N === 0 ? "50%" : 0, right: i % N === N - 1 ? "50%" : 0 }} />
              <span className="absolute bottom-0 top-0 left-1/2 w-px bg-night/70" style={{ top: Math.floor(i / N) === 0 ? "50%" : 0, bottom: Math.floor(i / N) === N - 1 ? "50%" : 0 }} />
              {v === 0 && stars.has(i) && <span className="z-0 h-1.5 w-1.5 rounded-full bg-night/80" />}
              {v !== 0 && <span className={`z-10 h-[88%] w-[88%] rounded-full shadow-md ${v === 1 ? "bg-night" : "bg-bone"}`} />}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-ash">{over ? (sc.bl > sc.wh ? `Game over. You win ${sc.bl} to ${sc.wh}.` : `Game over. White wins ${sc.wh} to ${sc.bl}.`) : msg}</p>
      {N > 9 && <p className="max-w-md text-center text-xs text-ash">The bot is a simple heuristic player, so bigger boards are good for practising shape and territory, not for testing yourself against a strong engine. A Monte Carlo engine is on the roadmap.</p>}
    </Panel>
  );
}
