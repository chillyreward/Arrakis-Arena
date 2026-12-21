"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { cut, piecePath, tabs } from "@/lib/games/jigsaw";
import { rng } from "@/lib/lab/rng";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { n: number; ghost: number }> = {
  pyon: { n: 3, ghost: 0.45 }, fremen: { n: 4, ghost: 0.3 }, fedaykin: { n: 5, ghost: 0.15 }, sardaukar: { n: 6, ghost: 0 }, kwisatz: { n: 8, ghost: 0 },
};
const W = 600, H = 420;
/** Paints an original desert scene from a seed: sky, sun or moon, stars, layered dunes, and sometimes an oasis. */
function paint(seed: number): string {
  const r = rng(seed).next, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d")!;
  const night = r() < 0.35;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.7);
  if (night) { sky.addColorStop(0, "#0b1030"); sky.addColorStop(1, "#3a2d55"); } else { const hue = 18 + r() * 25; sky.addColorStop(0, `hsl(${200 + r() * 20},55%,${55 + r() * 15}%)`); sky.addColorStop(1, `hsl(${hue},85%,${70 + r() * 10}%)`); }
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (night) for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,248,230,${0.3 + r() * 0.7})`; g.fillRect(r() * W, r() * H * 0.6, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1); }
  const sx = 80 + r() * (W - 160), sy = 60 + r() * 100, sr = night ? 26 : 38 + r() * 20;
  const glow = g.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3); glow.addColorStop(0, night ? "rgba(240,240,255,0.35)" : "rgba(255,220,150,0.6)"); glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow; g.fillRect(0, 0, W, H); g.fillStyle = night ? "#f3f0e6" : "#fff1c9"; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  if (night) { g.fillStyle = "#2b2348"; g.beginPath(); g.arc(sx + sr * 0.4, sy - sr * 0.15, sr * 0.9, 0, Math.PI * 2); g.fill(); }
  const layers = 4 + Math.floor(r() * 3);
  for (let l = 0; l < layers; l++) {
    const base = H * (0.45 + (l / layers) * 0.5), amp = 18 + r() * 40, f1 = 0.004 + r() * 0.008, f2 = 0.01 + r() * 0.02, ph = r() * 9;
    const light = night ? 18 + l * 6 : 42 + l * 7, hue = night ? 260 - l * 12 : 24 + r() * 14;
    g.fillStyle = `hsl(${hue},${night ? 30 : 62}%,${light}%)`; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) g.lineTo(x, base - amp * Math.sin(x * f1 + ph) - amp * 0.35 * Math.sin(x * f2 + ph * 2));
    g.lineTo(W, H); g.fill();
    // ridge highlight
    g.strokeStyle = `hsla(${hue},70%,${light + 14}%,0.55)`; g.lineWidth = 2; g.beginPath();
    for (let x = 0; x <= W; x += 4) { const y = base - amp * Math.sin(x * f1 + ph) - amp * 0.35 * Math.sin(x * f2 + ph * 2); if (x) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
    if (l === 1 && r() < 0.5) { // an oasis: pool and two palms
      const ox = 100 + r() * (W - 200), oy = base + 10; g.fillStyle = night ? "#3a4a7a" : "#3f8fb0"; g.beginPath(); g.ellipse(ox, oy, 50, 10, 0, 0, Math.PI * 2); g.fill();
      for (const dx of [-30, 26]) { g.strokeStyle = "#3a2410"; g.lineWidth = 4; g.beginPath(); g.moveTo(ox + dx, oy); g.quadraticCurveTo(ox + dx + 6, oy - 30, ox + dx + 2, oy - 55); g.stroke(); g.fillStyle = night ? "#1f3a2a" : "#2f6b3a"; for (let a = 0; a < 6; a++) { g.beginPath(); g.ellipse(ox + dx + 2 + Math.cos(a) * 14, oy - 55 + Math.sin(a) * 6, 16, 5, a, 0, Math.PI * 2); g.fill(); } }
    }
  }
  if (r() < 0.6) { g.fillStyle = night ? "#120c20" : "#3a2410"; const cx = 60 + r() * (W - 120), cy = H * 0.72; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(cx + i * 26, cy, 9, 5, 0, 0, Math.PI * 2); g.fill(); g.fillRect(cx + i * 26 - 1, cy - 12, 2, 10); } }
  return cv.toDataURL("image/jpeg", 0.88);
}
/** Rows of the tray under the frame: about one and a half pieces' width per column. */
const trayRows = (n: number) => Math.ceil((n * n) / (n * 1.5));
interface P { r: number; c: number; x: number; y: number; done: boolean; z: number }

export default function Jigsaw() {
  const [tier, setTier] = useTier("jigsaw");
  const cfg = CFG[tier];
  const [seed, setSeed] = useState(0);
  const [img, setImg] = useState("");
  const [pieces, setPieces] = useState<P[]>([]);
  const [k, setK] = useState(() => cut(3, 3, Math.random));
  const [moves, setMoves] = useState(0);
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const n = cfg.n, pw = W / n, ph = H / n, TOP = 0, TRAY = H + 30;
  const fresh = useCallback(() => {
    const s = Math.floor(Math.random() * 1e9); setSeed(s); setImg(paint(s)); setK(cut(n, n, Math.random)); setMoves(0);
    const ps: P[] = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) ps.push({ r, c, x: 0, y: 0, done: false, z: 0 });
    for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
    const perRow = Math.ceil((n * n) / trayRows(n));
    ps.forEach((p, i) => { p.x = (i % perRow) * (W / perRow) + (Math.random() - 0.5) * 6 - pw * 0.1; p.y = TRAY + Math.floor(i / perRow) * ph * 1.05 + (Math.random() - 0.5) * 6; p.z = i; });
    setPieces(ps);
  }, [n, pw, ph]);
  useEffect(() => { fresh(); }, [fresh]);
  const VH = TRAY + trayRows(n) * ph * 1.05 + 20;
  const pt = (e: React.PointerEvent) => { const s = svg.current!; const p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(s.getScreenCTM()!.inverse()); return [q.x, q.y]; };
  const done = pieces.length > 0 && pieces.every((p) => p.done);
  const placed = pieces.filter((p) => p.done).length;
  return (
    <Panel>
      <LevelPicker game="jigsaw" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3"><Stat k="Placed" v={`${placed}/${n * n}`} /><Stat k="Moves" v={moves} /><Btn onClick={fresh}>New picture</Btn></div>
      <svg ref={svg} viewBox={`-10 ${TOP - 10} ${W + 20} ${VH}`} className="w-full max-w-3xl touch-none select-none" role="application" aria-label={`Jigsaw, ${placed} of ${n * n} pieces placed`}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const [x, y] = pt(e); setPieces((ps) => ps.map((p, i) => (i === d.i ? { ...p, x: x - d.dx, y: y - d.dy } : p))); }}
        onPointerUp={() => { const d = drag.current; if (!d) return; drag.current = null; setMoves((m) => m + 1); setPieces((ps) => ps.map((p, i) => { if (i !== d.i) return p; const tx = p.c * pw, ty = p.r * ph; return Math.hypot(p.x - tx, p.y - ty) < Math.min(pw, ph) * 0.28 ? { ...p, x: tx, y: ty, done: true, z: -1 } : p; })); }}>
        <defs>{pieces.map((p) => <clipPath key={`${p.r}-${p.c}`} id={`jp-${seed}-${p.r}-${p.c}`}><path d={piecePath(tabs(k, p.r, p.c), p.c * pw, p.r * ph, pw, ph)} /></clipPath>)}</defs>
        <rect x={0} y={0} width={W} height={H} rx={6} fill="#1c1209" stroke="#5a4128" />
        {cfg.ghost > 0 && img && <image href={img} x={0} y={0} width={W} height={H} opacity={cfg.ghost} />}
        {[...pieces].map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z).map(({ p, i }) => (
          <g key={`${p.r}-${p.c}`} transform={`translate(${p.x - p.c * pw} ${p.y - p.r * ph})`} style={{ cursor: p.done ? "default" : "grab" }}
            onPointerDown={(e) => { if (p.done) return; const [x, y] = pt(e); drag.current = { i, dx: x - p.x, dy: y - p.y }; setPieces((ps) => { const top = Math.max(...ps.map((q) => q.z)) + 1; return ps.map((q, j) => (j === i ? { ...q, z: top } : q)); }); }}>
            <image href={img} x={0} y={0} width={W} height={H} clipPath={`url(#jp-${seed}-${p.r}-${p.c})`} />
            <path d={piecePath(tabs(k, p.r, p.c), p.c * pw, p.r * ph, pw, ph)} fill="none" stroke={p.done ? "rgba(0,0,0,0.12)" : "rgba(255,240,210,0.7)"} strokeWidth={p.done ? 0.6 : 1.4} />
          </g>
        ))}
      </svg>
      {done && <p className="font-display text-2xl text-flame">Complete in {moves} moves.</p>}
      <p className="max-w-md text-center text-xs text-ash">Drag pieces from below onto the frame. A piece locks when it is close to its spot. Every picture is painted fresh by code, so no two puzzles match. Start with the flat-edged border pieces.</p>
    </Panel>
  );
}
