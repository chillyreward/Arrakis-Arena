"use client";
import { useEffect, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
type B = number[][]; // 1 = you (black), -1 = bot
const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const init = (): B => { const b = Array.from({ length: 8 }, () => Array(8).fill(0)); b[3][3] = b[4][4] = -1; b[3][4] = b[4][3] = 1; return b; };
const flips = (b: B, y: number, x: number, p: number) => {
  if (b[y][x]) return [];
  const out: [number, number][] = [];
  for (const [dy, dx] of DIRS) { const line: [number, number][] = []; let a = y + dy, c = x + dx; while (a >= 0 && c >= 0 && a < 8 && c < 8 && b[a][c] === -p) { line.push([a, c]); a += dy; c += dx; } if (line.length && a >= 0 && c >= 0 && a < 8 && c < 8 && b[a][c] === p) out.push(...line); }
  return out;
};
const moves = (b: B, p: number) => { const m: [number, number][] = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (flips(b, y, x, p).length) m.push([y, x]); return m; };
const apply = (b: B, y: number, x: number, p: number) => { const n = b.map((r) => [...r]); flips(b, y, x, p).forEach(([a, c]) => (n[a][c] = p)); n[y][x] = p; return n; };
const W = [[100, -20, 10, 5, 5, 10, -20, 100], [-20, -50, -2, -2, -2, -2, -50, -20], [10, -2, 1, 1, 1, 1, -2, 10], [5, -2, 1, 0, 0, 1, -2, 5], [5, -2, 1, 0, 0, 1, -2, 5], [10, -2, 1, 1, 1, 1, -2, 10], [-20, -50, -2, -2, -2, -2, -50, -20], [100, -20, 10, 5, 5, 10, -20, 100]];
const botPick = (b: B) => { const m = moves(b, -1); if (!m.length) return null; return m.map(([y, x]) => ({ y, x, s: W[y][x] + flips(b, y, x, -1).length * 0.5 + Math.random() })).sort((a, b2) => b2.s - a.s)[0]; };
export default function Reversi() {
  const [b, setB] = useState<B>(init());
  const [turn, setTurn] = useState(1);
  const mine = moves(b, 1);
  const cnt = (p: number) => b.flat().filter((v) => v === p).length;
  useEffect(() => {
    if (turn !== -1) return;
    const t = setTimeout(() => {
      const m = botPick(b);
      if (m) { setB(apply(b, m.y, m.x, -1)); }
      setTurn(1);
    }, 600);
    return () => clearTimeout(t);
  }, [turn, b]);
  useEffect(() => { if (turn === 1 && !mine.length && moves(b, -1).length) setTurn(-1); }, [turn, b]); // eslint-disable-line
  const click = (y: number, x: number) => { if (turn !== 1 || !flips(b, y, x, 1).length) return; setB(apply(b, y, x, 1)); setTurn(-1); };
  const over = !mine.length && !moves(b, -1).length;
  return (
    <Panel>
      <div className="flex gap-3"><Stat k="You (dark)" v={cnt(1)} /><Stat k="Bot (light)" v={cnt(-1)} /><Btn onClick={() => { setB(init()); setTurn(1); }}>Restart</Btn></div>
      <div className="grid grid-cols-8 gap-[2px] rounded-xl bg-ridge p-1">
        {b.map((r, y) => r.map((v, x) => {
          const legal = turn === 1 && mine.some(([a, c]) => a === y && c === x);
          return <button key={`${y}${x}`} aria-label={`${y + 1},${x + 1}`} onClick={() => click(y, x)} className="flex h-9 w-9 items-center justify-center bg-[#2c4a2a] sm:h-11 sm:w-11">
            {v ? <span className={`h-[78%] w-[78%] rounded-full shadow ${v === 1 ? "bg-night ring-1 ring-ash" : "bg-bone"}`} /> : legal ? <span className="h-2 w-2 rounded-full bg-flame/70" /> : null}
          </button>;
        }))}
      </div>
      <p className="text-xs text-ash">{over ? (cnt(1) > cnt(-1) ? "You win. The Houses submit." : cnt(1) < cnt(-1) ? "The bot wins. Corners, always corners." : "A draw.") : turn === 1 ? (mine.length ? "Your move. Orange dots are legal." : "No move. Passing…") : "Bot is thinking…"}</p>
    </Panel>
  );
}
