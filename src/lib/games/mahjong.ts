/**
 * Mahjong solitaire (the tile-matching game, not four-player Mahjong). Tiles sit on a stacked layout; a tile is free when
 * nothing lies on top of it and its left or right side is open. Deals are built by removing random free pairs from the
 * full layout and giving each removed pair the same face, so every deal has at least one complete solution.
 */
export interface Pos { x: number; y: number; z: number }
export interface Tile extends Pos { id: number; face: number }
/** 34 faces: three suits of 1–9 (sand, water, spice), four winds, three dragons. Each face appears in pairs. */
export const FACES = 34;
export function layout(layers: [number, number][]): Pos[] {
  const [w0, h0] = layers[0], out: Pos[] = [];
  layers.forEach(([w, h], z) => { const ox = Math.floor((w0 - w) / 2), oy = Math.floor((h0 - h) / 2); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push({ x: x + ox, y: y + oy, z }); });
  return out;
}
const key = (p: Pos) => `${p.x},${p.y},${p.z}`;
export function isFree(p: Pos, alive: Set<string>): boolean {
  if (alive.has(key({ ...p, z: p.z + 1 }))) return false;
  return !alive.has(key({ ...p, x: p.x - 1 })) || !alive.has(key({ ...p, x: p.x + 1 }));
}
export function deal(positions: Pos[], rand: () => number): Tile[] {
  for (let attempt = 0; attempt < 500; attempt++) {
    const alive = new Set(positions.map(key)), byKey = new Map(positions.map((p) => [key(p), p]));
    const pairs: [Pos, Pos][] = [];
    while (alive.size >= 2) {
      const free = [...alive].map((k) => byKey.get(k)!).filter((p) => isFree(p, alive));
      if (free.length < 2) break;
      const i = Math.floor(rand() * free.length); let j = Math.floor(rand() * (free.length - 1)); if (j >= i) j++;
      pairs.push([free[i], free[j]]); alive.delete(key(free[i])); alive.delete(key(free[j]));
    }
    if (alive.size) continue;
    const faces: number[] = []; for (let i = 0; i < pairs.length; i++) faces.push(i % FACES);
    for (let i = faces.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [faces[i], faces[j]] = [faces[j], faces[i]]; }
    let id = 0; const tiles: Tile[] = [];
    pairs.forEach(([a, b], i) => { tiles.push({ ...a, id: id++, face: faces[i] }, { ...b, id: id++, face: faces[i] }); });
    return tiles;
  }
  throw new Error("could not deal");
}
export const aliveSet = (tiles: Tile[]) => new Set(tiles.map(key));
export function freeTiles(tiles: Tile[]): Tile[] { const s = aliveSet(tiles); return tiles.filter((t) => isFree(t, s)); }
export function matches(tiles: Tile[]): [Tile, Tile][] {
  const f = freeTiles(tiles), out: [Tile, Tile][] = [];
  for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) if (f[i].face === f[j].face) out.push([f[i], f[j]]);
  return out;
}
/** Re-deal the faces of the remaining tiles so the position is solvable again (the "shuffle" button). */
export function reshuffle(tiles: Tile[], rand: () => number): Tile[] {
  const fresh = deal(tiles.map(({ x, y, z }) => ({ x, y, z })), rand);
  const kinds = [...tiles.map((t) => t.face)].sort((a, b) => a - b), fk = [...new Set(fresh.map((t) => t.face))];
  // keep the same multiset of faces: map fresh pair-faces onto the old faces two by two
  const pool: number[] = []; for (let i = 0; i < kinds.length; i += 2) pool.push(kinds[i]);
  const remap = new Map<number, number[]>(); fk.forEach((f) => remap.set(f, []));
  const byFace = new Map<number, Tile[]>(); fresh.forEach((t) => byFace.set(t.face, [...(byFace.get(t.face) ?? []), t]));
  const out: Tile[] = []; let p = 0;
  for (const [, ts] of byFace) for (let i = 0; i < ts.length; i += 2) { const f = pool[p++]; out.push({ ...ts[i], face: f }, { ...ts[i + 1], face: f }); }
  void remap;
  return out.map((t, i) => ({ ...t, id: tiles[i]?.id ?? i }));
}
/** Is there a full solution from here? Depth-first with memo; fine for the layouts Arena uses. */
export function solvable(tiles: Tile[], budget = 20000): boolean | null {
  const memo = new Set<string>(); let steps = 0;
  const go = (ts: Tile[]): boolean | null => {
    if (!ts.length) return true;
    if (++steps > budget) return null;
    const k = ts.map((t) => t.id).sort((a, b) => a - b).join(",");
    if (memo.has(k)) return false;
    for (const [a, b] of matches(ts)) { const r = go(ts.filter((t) => t !== a && t !== b)); if (r) return true; if (r === null) return null; }
    memo.add(k); return false;
  };
  return go(tiles);
}
