// Reversi (Othello) engine: 64-bit bitboards, negamax with alpha-beta, exact endgame solve.
// Freestanding C++ compiled to WebAssembly with clang (no libc, no exceptions, no allocation).
// Squares are numbered row * 8 + col, row 0 at the top. Bit i of a board is square i.
// JavaScript passes each 64-bit board as two 32-bit halves, because that works in every browser without BigInt.
typedef unsigned long long u64;
typedef unsigned int u32;
#define EXPORT(name) __attribute__((export_name(name)))

static const u64 NOT_A = 0xfefefefefefefefeULL;  // clears column 0 after a move east or diagonal-east
static const u64 NOT_H = 0x7f7f7f7f7f7f7f7fULL;  // clears column 7 after a move west or diagonal-west

// The eight neighbours: N, S, E, W, NE, NW, SE, SW. A shift that would wrap round a board edge is masked off.
static inline u64 shift(u64 b, int d) {
  switch (d) {
    case 0: return b >> 8;
    case 1: return b << 8;
    case 2: return (b << 1) & NOT_A;
    case 3: return (b >> 1) & NOT_H;
    case 4: return (b >> 7) & NOT_A;
    case 5: return (b >> 9) & NOT_H;
    case 6: return (b << 9) & NOT_A;
    default: return (b << 7) & NOT_H;
  }
}

// All legal moves for the player with discs P against opponent discs O.
static u64 moves(u64 P, u64 O) {
  u64 empty = ~(P | O), m = 0;
  for (int d = 0; d < 8; d++) {
    u64 x = shift(P, d) & O;
    x |= shift(x, d) & O; x |= shift(x, d) & O; x |= shift(x, d) & O; x |= shift(x, d) & O; x |= shift(x, d) & O;
    m |= shift(x, d) & empty;
  }
  return m;
}

// Discs flipped by playing the single-bit move `mv`.
static u64 flips(u64 P, u64 O, u64 mv) {
  u64 f = 0;
  for (int d = 0; d < 8; d++) {
    u64 line = 0, x = shift(mv, d);
    while (x & O) { line |= x; x = shift(x, d); }
    if (x & P) f |= line;
  }
  return f;
}

static const u64 CORNERS = 0x8100000000000081ULL;
static const u64 X_SQ = 0x0042000000004200ULL;   // diagonal neighbours of corners: risky
static const u64 C_SQ = 0x4081000000008142ULL;   // edge neighbours of corners
static const u64 EDGES = 0xff818181818181ffULL;

static inline int pop(u64 b) { return __builtin_popcountll(b); }

static u64 g_nodes, g_limit;
static bool g_stop;

// Static evaluation from the point of view of the side to move: corners, risky squares, mobility, edges.
static int evaluate(u64 P, u64 O) {
  int s = 25 * (pop(P & CORNERS) - pop(O & CORNERS));
  s -= 8 * (pop(P & X_SQ) - pop(O & X_SQ));
  s -= 3 * (pop(P & C_SQ) - pop(O & C_SQ));
  s += 2 * (pop(P & EDGES) - pop(O & EDGES));
  s += 5 * (pop(moves(P, O)) - pop(moves(O, P)));
  return s;
}

// Order moves: corners first, then everything else by how few moves it leaves the opponent.
static int order(u64 P, u64 O, u64 mm, u64* out) {
  int n = 0; int key[32]; u64 mv[32];
  while (mm && n < 32) {
    u64 b = mm & (~mm + 1); mm ^= b;
    u64 f = flips(P, O, b);
    int k = (b & CORNERS ? -1000 : 0) + pop(moves(O & ~f, (P | f | b)));
    int i = n++;
    while (i > 0 && key[i - 1] > k) { key[i] = key[i - 1]; mv[i] = mv[i - 1]; i--; }
    key[i] = k; mv[i] = b;
  }
  for (int i = 0; i < n; i++) out[i] = mv[i];
  return n;
}

static const int INF = 1000000;

// Negamax alpha-beta. At the end of the game the score is the exact disc difference scaled up.
static int search(u64 P, u64 O, int depth, int alpha, int beta, bool passed) {
  if (g_stop) return 0;
  if (++g_nodes > g_limit) { g_stop = true; return 0; }
  u64 mm = moves(P, O);
  if (!mm) {
    if (passed || !moves(O, P)) return 100 * (pop(P) - pop(O));  // game over: exact result
    return -search(O, P, depth, -beta, -alpha, true);
  }
  if (depth <= 0) return evaluate(P, O);
  u64 list[32]; int n = order(P, O, mm, list);
  int best = -INF;
  for (int i = 0; i < n; i++) {
    u64 f = flips(P, O, list[i]);
    int v = -search(O & ~f, P | f | list[i], depth - 1, -beta, -alpha, false);
    if (g_stop) return 0;
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

static u64 join(u32 lo, u32 hi) { return ((u64)hi << 32) | lo; }

static u64 perft_rec(u64 P, u64 O, int depth, bool passed) {
  if (depth == 0) return 1;
  u64 mm = moves(P, O);
  if (!mm) {
    if (passed || !moves(O, P)) return 1;      // a finished game counts as one leaf
    return perft_rec(O, P, depth - 1, true);   // a pass uses a ply, as in the standard published counts
  }
  u64 total = 0;
  while (mm) {
    u64 b = mm & (~mm + 1); mm ^= b;
    u64 f = flips(P, O, b);
    total += perft_rec(O & ~f, P | f | b, depth - 1, false);
  }
  return total;
}

extern "C" {
// Legal moves as a bitboard, returned in two halves through reversi_hi() after calling reversi_lo().
static u64 g_ret;
EXPORT("legal_moves") u32 legal_moves(u32 plo, u32 phi, u32 olo, u32 ohi) { g_ret = moves(join(plo, phi), join(olo, ohi)); return (u32)g_ret; }
EXPORT("ret_hi") u32 ret_hi() { return (u32)(g_ret >> 32); }
// Discs flipped by playing square `sq` (0 to 63).
EXPORT("flips_of") u32 flips_of(u32 plo, u32 phi, u32 olo, u32 ohi, int sq) { g_ret = flips(join(plo, phi), join(olo, ohi), 1ULL << sq); return (u32)g_ret; }
// perft as a double (exact up to 2^53, far beyond the depths used here).
EXPORT("perft") double perft(u32 plo, u32 phi, u32 olo, u32 ohi, int depth) { return (double)perft_rec(join(plo, phi), join(olo, ohi), depth, false); }
// Best move for the side that owns P. Returns the square 0..63, or -1 when there is no legal move.
// `depth` is the search depth; `empties_exact` is the number of empty squares at or below which the rest is solved to the end;
// `node_limit` caps the work so the search always returns promptly (iterative deepening keeps the best completed depth).
EXPORT("best_move") int best_move(u32 plo, u32 phi, u32 olo, u32 ohi, int depth, int empties_exact, double node_limit) {
  u64 P = join(plo, phi), O = join(olo, ohi);
  u64 mm = moves(P, O);
  if (!mm) return -1;
  u64 list[32]; int n = order(P, O, mm, list);
  int empties = 64 - pop(P | O);
  int maxd = empties <= empties_exact ? empties : depth;
  int bestSq = __builtin_ctzll(list[0]);
  g_limit = (u64)node_limit; g_nodes = 0; g_stop = false;
  for (int d = 1; d <= maxd; d++) {
    int alpha = -INF, local = -1, localScore = -INF;
    for (int i = 0; i < n; i++) {
      u64 f = flips(P, O, list[i]);
      int v = -search(O & ~f, P | f | list[i], d - 1, -INF, -alpha, false);
      if (g_stop) break;
      if (v > localScore) { localScore = v; local = i; }
      if (v > alpha) alpha = v;
    }
    if (g_stop) break;            // keep the previous completed depth's choice
    bestSq = __builtin_ctzll(list[local]);
    // move the best move to the front for the next, deeper pass
    u64 t = list[local]; for (int k = local; k > 0; k--) list[k] = list[k - 1]; list[0] = t;
  }
  return bestSq;
}
EXPORT("nodes_searched") double nodes_searched() { return (double)g_nodes; }
}
