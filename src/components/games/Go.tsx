"use client";
import { useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
const N = 9;
const nbrs = (i: number) => { const y = Math.floor(i / N), x = i % N, o: number[] = []; if (y > 0) o.push(i - N); if (y < N - 1) o.push(i + N); if (x > 0) o.push(i - 1); if (x < N - 1) o.push(i + 1); return o; };
function group(b: number[], i: number) { const col = b[i], seen = new Set([i]), st = [i], libs = new Set<number>(); while (st.length) { const k = st.pop()!; for (const n of nbrs(k)) { if (b[n] === 0) libs.add(n); else if (b[n] === col && !seen.has(n)) { seen.add(n); st.push(n); } } } return { stones: [...seen], libs }; }
function play(b: number[], i: number, p: number, prev: string | null) {
  if (b[i]) return null;
  const n = [...b]; n[i] = p; let cap = 0;
  for (const k of nbrs(i)) if (n[k] === -p) { const g = group(n, k); if (!g.libs.size) { g.stones.forEach((s) => (n[s] = 0)); cap += g.stones.length; } }
  if (!group(n, i).libs.size) return null; // suicide
  if (prev !== null && n.join() === prev) return null; // ko
  return { board: n, cap };
}
function score(b: number[]) {
  let bl = 0, wh = 0; const seen = new Set<number>();
  for (let i = 0; i < b.length; i++) {
    if (b[i] === 1) bl++; else if (b[i] === -1) wh++;
    else if (!seen.has(i)) { const reg = [i], st = [i]; seen.add(i); const bord = new Set<number>(); while (st.length) { const k = st.pop()!; for (const n of nbrs(k)) { if (b[n] === 0) { if (!seen.has(n)) { seen.add(n); st.push(n); reg.push(n); } } else bord.add(b[n]); } } if (bord.size === 1) { if (bord.has(1)) bl += reg.length; else wh += reg.length; } }
  }
  return { bl, wh: wh + 6.5 };
}
export default function Go() {
  const [b, setB] = useState<number[]>(Array(N * N).fill(0));
  const [prev, setPrev] = useState<string | null>(null);
  const [turn, setTurn] = useState(1);
  const [caps, setCaps] = useState({ b: 0, w: 0 });
  const [passes, setPasses] = useState(0);
  const [msg, setMsg] = useState("Your move (black).");
  const over = passes >= 2;
  const humanPlay = (i: number) => {
    if (turn !== 1 || over) return;
    const r = play(b, i, 1, prev); if (!r) { setMsg("Illegal: suicide or ko."); return; }
    setPrev(b.join()); setB(r.board); setCaps((c) => ({ ...c, b: c.b + r.cap })); setPasses(0); setTurn(-1); setMsg("Bot thinking…");
  };
  const pass = () => { if (turn !== 1 || over) return; setPasses((p) => p + 1); setTurn(-1); setMsg("You passed."); };
  useEffect(() => {
    if (turn !== -1 || over) return;
    const t = setTimeout(() => {
      const cand: { i: number; s: number; r: NonNullable<ReturnType<typeof play>> }[] = [];
      for (let i = 0; i < N * N; i++) {
        const r = play(b, i, -1, prev); if (!r) continue;
        const ownEye = nbrs(i).every((k) => b[k] === -1); if (ownEye) continue;
        const atari = nbrs(i).filter((k) => b[k] === 1 && group(r.board, k).libs.size === 1).length;
        const centre = 4 - (Math.abs((i % N) - 4) + Math.abs(Math.floor(i / N) - 4)) / 2;
        cand.push({ i, s: r.cap * 10 + atari * 3 + centre + Math.random() * 2, r });
      }
      const wantPass = passes >= 1 && score(b).wh > score(b).bl;
      if (!cand.length || wantPass) { setPasses((p) => p + 1); setMsg("Bot passed."); setTurn(1); return; }
      const best = cand.sort((a, c) => c.s - a.s)[0];
      setPrev(b.join()); setB(best.r.board); setCaps((c) => ({ ...c, w: c.w + best.r.cap })); setPasses(0); setTurn(1); setMsg("Your move.");
    }, 500);
    return () => clearTimeout(t);
  }, [turn, over]); // eslint-disable-line
  const sc = score(b);
  return (
    <Panel>
      <div className="flex flex-wrap justify-center gap-3"><Stat k="Black (you)" v={`${sc.bl} · ${caps.b} caps`} /><Stat k="White + 6.5" v={`${sc.wh} · ${caps.w} caps`} /></div>
      <div className="flex gap-2"><Btn onClick={pass}>Pass</Btn><Btn onClick={() => { setB(Array(N * N).fill(0)); setPrev(null); setTurn(1); setCaps({ b: 0, w: 0 }); setPasses(0); setMsg("Your move (black)."); }}>New game</Btn></div>
      <div className="relative rounded-xl bg-[#c9a36a] p-3 shadow-inner">
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${N}, 1fr)`, gridTemplateRows: `repeat(${N}, 1fr)`, width: "min(70vw, 432px)", height: "min(70vw, 432px)" }}>
          {b.map((v, i) => (
            <button key={i} onClick={() => humanPlay(i)} aria-label={`point ${i % N + 1},${Math.floor(i / N) + 1}`} className="relative flex h-full w-full items-center justify-center">
              <span className="absolute left-0 right-0 top-1/2 h-px bg-night/70" style={{ left: i % N === 0 ? "50%" : 0, right: i % N === N - 1 ? "50%" : 0 }} />
              <span className="absolute bottom-0 top-0 left-1/2 w-px bg-night/70" style={{ top: Math.floor(i / N) === 0 ? "50%" : 0, bottom: Math.floor(i / N) === N - 1 ? "50%" : 0 }} />
              {v !== 0 && <span className={`z-10 h-[86%] w-[86%] rounded-full shadow-md ${v === 1 ? "bg-night" : "bg-bone"}`} />}
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm text-ash">{over ? (sc.bl > sc.wh ? `Game over. You win ${sc.bl} to ${sc.wh}.` : `Game over. White wins ${sc.wh} to ${sc.bl}.`) : msg}</p>
    </Panel>
  );
}
