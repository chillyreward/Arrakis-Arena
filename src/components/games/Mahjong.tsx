"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Btn, Panel, Stat } from "./ui";
import LevelPicker, { useTier } from "./LevelPicker";
import { aliveSet, deal, isFree, layout, matches, reshuffle, type Tile } from "@/lib/games/mahjong";
import type { TierId } from "@/lib/levels/tiers";

const CFG: Record<TierId, { layers: [number, number][]; hints: boolean; undo: boolean; shuffles: number }> = {
  pyon: { layers: [[6, 4], [4, 2]], hints: true, undo: true, shuffles: 9 },
  fremen: { layers: [[8, 5], [6, 3], [4, 1]], hints: true, undo: true, shuffles: 3 },
  fedaykin: { layers: [[10, 6], [8, 4], [6, 2]], hints: true, undo: true, shuffles: 2 },
  sardaukar: { layers: [[12, 7], [10, 5], [8, 3], [4, 1]], hints: false, undo: true, shuffles: 1 },
  kwisatz: { layers: [[12, 8], [10, 6], [8, 4], [6, 2], [2, 1]], hints: false, undo: false, shuffles: 0 },
};
const SUIT = [{ name: "sand", col: "#e6cfa3", mark: "●" }, { name: "water", col: "#6b93e8", mark: "▮" }, { name: "spice", col: "#e07a2e", mark: "✦" }];
// [face, colour on a selected (dark) tile, colour on a normal (light) tile]. Dragons keep their colour on
// both, otherwise the red and green dragon look identical and can't be told apart.
const HONOUR = [["N", "#e6cfa3", "#2a1a0c"], ["E", "#e6cfa3", "#2a1a0c"], ["S", "#e6cfa3", "#2a1a0c"], ["W", "#e6cfa3", "#2a1a0c"], ["◆", "#ff6b5b", "#b3261e"], ["◆", "#4fb59a", "#17684d"], ["◇", "#f5efe4", "#2a1a0c"]];
export function faceLabel(f: number) {
  if (f < 27) { const s = SUIT[Math.floor(f / 9)]; return { top: String((f % 9) + 1), sub: s.mark, col: s.col, ink: "#2a1a0c", name: `${(f % 9) + 1} of ${s.name}` }; }
  const [t, col, ink] = HONOUR[f - 27]; const names = ["north wind", "east wind", "south wind", "west wind", "red dragon", "green dragon", "white dragon"];
  return { top: t, sub: "", col, ink, name: names[f - 27] };
}

export default function Mahjong() {
  const [tier, setTier] = useTier("mahjong");
  const cfg = CFG[tier];
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [hist, setHist] = useState<Tile[][]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [glow, setGlow] = useState<number[]>([]);
  const [shuf, setShuf] = useState(0);
  const fresh = useCallback(() => { setTiles(deal(layout(cfg.layers), Math.random)); setHist([]); setSel(null); setGlow([]); setShuf(cfg.shuffles); }, [cfg.layers, cfg.shuffles]);
  useEffect(() => { fresh(); }, [fresh]);
  const alive = useMemo(() => aliveSet(tiles), [tiles]);
  const moves = useMemo(() => matches(tiles), [tiles]);
  const [w0, h0] = cfg.layers[0];
  const click = (t: Tile) => {
    if (!isFree(t, alive)) return;
    if (sel === null) { setSel(t.id); return; }
    if (sel === t.id) { setSel(null); return; }
    const a = tiles.find((x) => x.id === sel)!;
    if (a.face === t.face) { setHist([...hist, tiles]); setTiles(tiles.filter((x) => x.id !== a.id && x.id !== t.id)); setSel(null); setGlow([]); }
    else setSel(t.id);
  };
  const stuck = tiles.length > 0 && moves.length === 0;
  const sorted = [...tiles].sort((a, b) => a.z - b.z || a.y - b.y || b.x - a.x);
  return (
    <Panel>
      <LevelPicker game="mahjong" value={tier} onChange={setTier} />
      <div className="flex flex-wrap justify-center gap-3">
        <Stat k="Tiles left" v={tiles.length} /><Stat k="Open pairs" v={moves.length} />
        <Btn onClick={fresh}>New deal</Btn>
        {cfg.undo && hist.length > 0 && <Btn onClick={() => { setTiles(hist[hist.length - 1]); setHist(hist.slice(0, -1)); setSel(null); }}>Undo</Btn>}
        {cfg.hints && moves.length > 0 && <Btn onClick={() => setGlow([moves[0][0].id, moves[0][1].id])}>Hint</Btn>}
        {shuf > 0 && <Btn onClick={() => { setTiles(reshuffle(tiles, Math.random)); setShuf(shuf - 1); setSel(null); setGlow([]); }}>Shuffle ({shuf})</Btn>}
      </div>
      <div className="w-full overflow-x-auto pb-2">
        <div className="relative mx-auto" style={{ width: `min(100%, ${w0 * 56 + 24}px)`, aspectRatio: `${w0 * 4 + 2.4} / ${h0 * 5.2 + 2.4}` }}>
          {sorted.map((t) => {
            const f = faceLabel(t.face), free = isFree(t, alive);
            return (
              <button key={t.id} onClick={() => click(t)} aria-label={`${f.name}${free ? "" : ", blocked"}`} aria-pressed={sel === t.id}
                className={`absolute flex flex-col items-center justify-center rounded-md border font-display leading-none  transition ${sel === t.id ? "border-flame bg-[#3b2a14] ring-2 ring-flame" : glow.includes(t.id) ? "border-bone bg-[#2a3a2a]" : "border-[#5a4128]"} ${free ? "" : "brightness-[0.62]"}`}
                data-z={t.z}
                style={{ background: sel === t.id || glow.includes(t.id) ? undefined : ["#efe2c6", "#f5ead2", "#faf2df", "#fdf8ec", "#ffffff"][t.z] ?? "#fff", left: `${((t.x * 4 - t.z * 0.7 + 1.2) / (w0 * 4 + 2.4)) * 100}%`, top: `${((t.y * 5.2 - t.z * 0.7 + 1.2) / (h0 * 5.2 + 2.4)) * 100}%`, width: `${(4 / (w0 * 4 + 2.4)) * 100}%`, height: `${(5.2 / (h0 * 5.2 + 2.4)) * 100}%`, zIndex: t.z * 100 + t.y, boxShadow: `${2 + t.z}px ${3 + t.z * 1.5}px 0 #2a1a0c, ${2 + t.z}px ${3 + t.z * 1.5}px ${4 + t.z * 3}px rgba(0,0,0,${0.25 + t.z * 0.1})` }}>
                <span className="text-[clamp(10px,3.2vw,22px)]" style={{ color: sel === t.id || glow.includes(t.id) ? f.col : f.ink }}>{f.top}</span>
                {f.sub && <span className="text-[clamp(8px,2.2vw,14px)]" style={{ color: f.col === "#e6cfa3" ? "#a8571c" : f.col }}>{f.sub}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {!tiles.length && <p className="font-display text-2xl text-flame">Cleared. The sietch is yours.</p>}
      {stuck && <p className="text-center text-sand">No open pairs. {cfg.undo ? "Undo a few moves" : ""}{cfg.undo && shuf ? " or " : ""}{shuf ? "shuffle" : ""}{!cfg.undo && !shuf ? "This deal is lost; every deal had a solution, so try again." : "."}</p>}
      <p className="max-w-lg text-center text-xs text-ash">Match two identical free tiles to remove them. A tile is free when nothing sits on it and its left or right side is open (dimmed tiles are blocked). Suits: sand ●, water ▮, spice ✦, numbered 1–9; four winds N E S W; three dragons: red ◆, green ◆ and white ◇. Every deal is built to be solvable.</p>
    </Panel>
  );
}
