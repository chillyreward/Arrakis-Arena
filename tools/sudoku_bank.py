#!/usr/bin/env python3
"""Offline tool: builds the Sudoku puzzle bank used by Arrakis Arena.

Every puzzle has exactly one solution and a grade that says which human techniques are needed:
  singles  naked singles and hidden singles are enough
  pairs    also needs naked pairs and pointing/claiming (locked candidates)
  hard     needs something beyond those (the app tells you so; it still gives the answer, not the method)

Pure standard library. Deterministic for a given --seed, so the bank can be regenerated and diffed.
Usage:  python3 tools/sudoku_bank.py --per-grade 40 --seed 2027 --out src/lib/games/sudoku-bank.json
"""
import argparse, json, os, random, sys

ROWS = [[r * 9 + c for c in range(9)] for r in range(9)]
COLS = [[r * 9 + c for r in range(9)] for c in range(9)]
BOXES = [[(br * 3 + r) * 9 + bc * 3 + c for r in range(3) for c in range(3)] for br in range(3) for bc in range(3)]
UNITS = ROWS + COLS + BOXES
PEERS = [set(sum((u for u in UNITS if i in u), [])) - {i} for i in range(81)]
ALL = 0x1FF  # bits 0..8 = digits 1..9


def count_solutions(grid, limit=2):
    """Backtracking with bitmask candidates and minimum-remaining-values. Returns how many solutions, up to limit."""
    g = list(grid)
    rows, cols, boxes = [0] * 9, [0] * 9, [0] * 9
    for i, v in enumerate(g):
        if v:
            b = 1 << (v - 1); r, c = divmod(i, 9)
            if rows[r] & b or cols[c] & b or boxes[(r // 3) * 3 + c // 3] & b:
                return 0
            rows[r] |= b; cols[c] |= b; boxes[(r // 3) * 3 + c // 3] |= b
    found = 0

    def go():
        nonlocal found
        best, bestmask, bc = -1, 0, 10
        for i in range(81):
            if g[i] == 0:
                r, c = divmod(i, 9)
                m = ALL & ~(rows[r] | cols[c] | boxes[(r // 3) * 3 + c // 3])
                n = bin(m).count("1")
                if n < bc:
                    best, bestmask, bc = i, m, n
                    if n <= 1:
                        break
        if best < 0:
            found += 1
            return
        if bc == 0:
            return
        r, c = divmod(best, 9); bx = (r // 3) * 3 + c // 3
        m = bestmask
        while m and found < limit:
            b = m & -m; m ^= b
            rows[r] |= b; cols[c] |= b; boxes[bx] |= b; g[best] = b.bit_length()
            go()
            rows[r] &= ~b; cols[c] &= ~b; boxes[bx] &= ~b; g[best] = 0

    go()
    return found


def random_solution(rng):
    g = [0] * 81
    rows, cols, boxes = [0] * 9, [0] * 9, [0] * 9

    def go(i):
        if i == 81:
            return True
        r, c = divmod(i, 9); bx = (r // 3) * 3 + c // 3
        digits = list(range(1, 10)); rng.shuffle(digits)
        for d in digits:
            b = 1 << (d - 1)
            if rows[r] & b or cols[c] & b or boxes[bx] & b:
                continue
            rows[r] |= b; cols[c] |= b; boxes[bx] |= b; g[i] = d
            if go(i + 1):
                return True
            rows[r] &= ~b; cols[c] &= ~b; boxes[bx] &= ~b; g[i] = 0
        return False

    assert go(0)
    return g


def candidates(grid):
    cand = [0] * 81
    for i in range(81):
        if grid[i] == 0:
            used = 0
            for p in PEERS[i]:
                if grid[p]:
                    used |= 1 << (grid[p] - 1)
            cand[i] = ALL & ~used
    return cand


def grade(puzzle):
    """Solve with human techniques only. Returns 'singles', 'pairs' or 'hard'."""
    g = list(puzzle); cand = candidates(g)
    level = "singles"

    def place(i, d):
        g[i] = d; cand[i] = 0
        b = 1 << (d - 1)
        for p in PEERS[i]:
            cand[p] &= ~b

    while any(v == 0 for v in g):
        progress = False
        # naked single
        for i in range(81):
            if g[i] == 0 and cand[i] and cand[i] & (cand[i] - 1) == 0:
                place(i, cand[i].bit_length()); progress = True
        if progress:
            continue
        # hidden single
        for u in UNITS:
            for d in range(1, 10):
                b = 1 << (d - 1)
                if any(g[i] == d for i in u):
                    continue
                spots = [i for i in u if g[i] == 0 and cand[i] & b]
                if len(spots) == 1:
                    place(spots[0], d); progress = True
        if progress:
            continue
        # beyond singles
        level = "pairs"
        # naked pairs
        for u in UNITS:
            cells = [i for i in u if g[i] == 0 and bin(cand[i]).count("1") == 2]
            for a in range(len(cells)):
                for bb in range(a + 1, len(cells)):
                    if cand[cells[a]] == cand[cells[bb]]:
                        m = cand[cells[a]]
                        for i in u:
                            if g[i] == 0 and i not in (cells[a], cells[bb]) and cand[i] & m:
                                cand[i] &= ~m; progress = True
        # pointing / claiming (locked candidates)
        for bx in BOXES:
            for d in range(1, 10):
                b = 1 << (d - 1)
                spots = [i for i in bx if g[i] == 0 and cand[i] & b]
                if len(spots) < 2:
                    continue
                for line in ROWS + COLS:
                    if all(s in line for s in spots):
                        for i in line:
                            if i not in bx and g[i] == 0 and cand[i] & b:
                                cand[i] &= ~b; progress = True
        for line in ROWS + COLS:
            for d in range(1, 10):
                b = 1 << (d - 1)
                spots = [i for i in line if g[i] == 0 and cand[i] & b]
                if len(spots) < 2:
                    continue
                for bx in BOXES:
                    if all(s in bx for s in spots):
                        for i in bx:
                            if i not in line and g[i] == 0 and cand[i] & b:
                                cand[i] &= ~b; progress = True
        if not progress:
            return "hard"
    return level


def dig(solution, rng, target_clues):
    """Remove clues in random order while the solution stays unique, until target_clues remain or nothing more can go."""
    p = list(solution)
    order = list(range(81)); rng.shuffle(order)
    clues = 81
    for i in order:
        if clues <= target_clues:
            break
        keep = p[i]; p[i] = 0
        if count_solutions(p, 2) != 1:
            p[i] = keep
        else:
            clues -= 1
    return p


def build(per_grade, seed):
    rng = random.Random(seed)
    bank = {"singles": [], "pairs": [], "hard": []}
    seen = set()
    attempts = 0
    # clue targets that tend to produce each grade; the grade is always measured, never assumed
    targets = {"singles": (36, 46), "pairs": (28, 34), "hard": (22, 27)}
    while any(len(v) < per_grade for v in bank.values()):
        attempts += 1
        if attempts > per_grade * 3000:
            sys.exit("could not fill the bank: " + str({k: len(v) for k, v in bank.items()}))
        want = min((k for k in bank if len(bank[k]) < per_grade), key=lambda k: len(bank[k]))
        sol = random_solution(rng)
        puz = dig(sol, rng, rng.randint(*targets[want]))
        g = grade(puz)
        if g != want and len(bank[g]) >= per_grade:
            continue
        s = "".join(map(str, puz))
        if s in seen:
            continue
        seen.add(s)
        bank[g].append({"puzzle": s, "solution": "".join(map(str, sol)), "clues": sum(1 for v in puz if v)})
    return bank


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--per-grade", type=int, default=40)
    ap.add_argument("--seed", type=int, default=2027)
    ap.add_argument("--out", default="src/lib/games/sudoku-bank.json")
    a = ap.parse_args()
    bank = build(a.per_grade, a.seed)
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w") as f:
        json.dump({"seed": a.seed, "grades": bank}, f, separators=(",", ":"))
    print({k: len(v) for k, v in bank.items()}, "->", a.out)
