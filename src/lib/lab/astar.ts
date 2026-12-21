/** A* on a grid. '#' is a wall, '~' is rough ground (cost 3), anything else costs 1. 4- or 8-connected. */
export interface Cell { r: number; c: number }
export interface Result { path: Cell[]; cost: number; expanded: Cell[] }
const key = (r: number, c: number) => r * 1000 + c;
export function astar(grid: string[], from: Cell, to: Cell, diagonal = false, heuristicWeight = 1): Result | null {
  const R = grid.length, C = grid[0].length;
  const cost = (r: number, c: number) => (grid[r][c] === "~" ? 3 : 1);
  const h = (r: number, c: number) => {
    const dr = Math.abs(r - to.r), dc = Math.abs(c - to.c);
    return heuristicWeight * (diagonal ? Math.max(dr, dc) : dr + dc); // admissible for weight 1 because every step costs at least 1
  };
  const g = new Map<number, number>([[key(from.r, from.c), 0]]);
  const prev = new Map<number, number>();
  const open: { r: number; c: number; f: number; h: number }[] = [{ ...from, f: h(from.r, from.c), h: h(from.r, from.c) }];
  const closed = new Set<number>();
  const expanded: Cell[] = [];
  const dirs = diagonal ? [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
  while (open.length) {
    let bi = 0;
    // lowest f first; on a tie prefer the cell nearer the goal, so open ground is crossed in a straight line
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f || (open[i].f === open[bi].f && open[i].h < open[bi].h)) bi = i;
    const cur = open.splice(bi, 1)[0];
    const ck = key(cur.r, cur.c);
    if (closed.has(ck)) continue;
    closed.add(ck); expanded.push({ r: cur.r, c: cur.c });
    if (cur.r === to.r && cur.c === to.c) {
      const path: Cell[] = []; let k: number | undefined = ck;
      while (k !== undefined) { path.push({ r: Math.floor(k / 1000), c: k % 1000 }); k = prev.get(k); }
      return { path: path.reverse(), cost: g.get(ck)!, expanded };
    }
    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr, nc = cur.c + dc;
      if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] === "#") continue;
      if (dr && dc && (grid[cur.r + dr][cur.c] === "#" || grid[cur.r][cur.c + dc] === "#")) continue; // no cutting corners
      const step = cost(nr, nc);
      const ng = g.get(ck)! + step, nk = key(nr, nc);
      if (ng < (g.get(nk) ?? Infinity)) { g.set(nk, ng); prev.set(nk, ck); open.push({ r: nr, c: nc, f: ng + h(nr, nc), h: h(nr, nc) }); }
    }
  }
  return null;
}
