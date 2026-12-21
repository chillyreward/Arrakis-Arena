/** Go rules on an N × N board (area scoring, simple ko, no suicide). Pure, so they can be tested. 1 = black, -1 = white. */
export function goRules(N: number) {
  const nbrs = (i: number) => { const y = Math.floor(i / N), x = i % N, o: number[] = []; if (y > 0) o.push(i - N); if (y < N - 1) o.push(i + N); if (x > 0) o.push(i - 1); if (x < N - 1) o.push(i + 1); return o; };
  function group(b: number[], i: number) {
    const col = b[i], seen = new Set([i]), st = [i], libs = new Set<number>();
    while (st.length) { const k = st.pop()!; for (const n of nbrs(k)) { if (b[n] === 0) libs.add(n); else if (b[n] === col && !seen.has(n)) { seen.add(n); st.push(n); } } }
    return { stones: [...seen], libs };
  }
  /** Returns the new board and the number captured, or null if the move is illegal (occupied, suicide, or retakes a ko). */
  function play(b: number[], i: number, p: number, prev: string | null) {
    if (b[i]) return null;
    const n = [...b]; n[i] = p; let cap = 0;
    for (const k of nbrs(i)) if (n[k] === -p) { const g = group(n, k); if (!g.libs.size) { g.stones.forEach((s) => (n[s] = 0)); cap += g.stones.length; } }
    if (!group(n, i).libs.size) return null;
    if (prev !== null && n.join() === prev) return null;
    return { board: n, cap };
  }
  /** Area scoring: stones on the board plus empty regions bordered by one colour only. White gets komi. */
  function score(b: number[], komi = 6.5) {
    let bl = 0, wh = 0; const seen = new Set<number>();
    for (let i = 0; i < b.length; i++) {
      if (b[i] === 1) bl++; else if (b[i] === -1) wh++;
      else if (!seen.has(i)) {
        const reg = [i], st = [i]; seen.add(i); const bord = new Set<number>();
        while (st.length) { const k = st.pop()!; for (const n of nbrs(k)) { if (b[n] === 0) { if (!seen.has(n)) { seen.add(n); st.push(n); reg.push(n); } } else bord.add(b[n]); } }
        if (bord.size === 1) { if (bord.has(1)) bl += reg.length; else wh += reg.length; }
      }
    }
    return { bl, wh: wh + komi };
  }
  /** Star points (hoshi) for 9, 13 and 19. */
  const stars = (): number[] => {
    const p = N === 9 ? [2, 4, 6] : N === 13 ? [3, 6, 9] : N === 19 ? [3, 9, 15] : [];
    return p.flatMap((y) => p.map((x) => y * N + x));
  };
  return { N, nbrs, group, play, score, stars };
}
export type GoRules = ReturnType<typeof goRules>;

/**
 * The bot's move for White. `noise` adds randomness; `careful` adds the Sardaukar instincts:
 * rescue own stones in atari and avoid playing into atari.
 */
export function botMove(R: GoRules, b: number[], prev: string | null, opts: { noise: number; careful: boolean; random?: boolean }, rand = Math.random) {
  const { N, nbrs, group, play } = R;
  const c = (N - 1) / 2;
  const cand: { i: number; s: number; r: NonNullable<ReturnType<GoRules["play"]>> }[] = [];
  for (let i = 0; i < N * N; i++) {
    const r = play(b, i, -1, prev); if (!r) continue;
    if (nbrs(i).every((k) => b[k] === -1)) continue; // never fill its own eye
    let s = rand() * opts.noise;
    if (!opts.random) {
      const atari = nbrs(i).filter((k) => b[k] === 1 && group(r.board, k).libs.size === 1).length;
      const centre = (c - (Math.abs((i % N) - c) + Math.abs(Math.floor(i / N) - c)) / 2) * (8 / N);
      s += r.cap * 10 + atari * 3 + centre;
      if (opts.careful) {
        const myLibs = group(r.board, i).libs.size;
        if (myLibs === 1) s -= 12; // self-atari
        const saved = nbrs(i).filter((k) => b[k] === -1 && group(b, k).libs.size === 1 && group(r.board, k).libs.size > 1).length;
        s += saved * 9;
      }
    }
    cand.push({ i, s, r });
  }
  if (!cand.length) return null;
  return cand.sort((a, z) => z.s - a.s)[0];
}
