// Sudoku solver using Knuth's Dancing Links (Algorithm X) on the exact-cover form of the puzzle.
// 729 candidate rows (row, column, digit) cover 324 constraints:
//   each cell holds one digit; each row, column and box holds each digit once.
// Freestanding C++ for WebAssembly: no libc, all storage static.
#define EXPORT(name) __attribute__((export_name(name)))
enum { NCOL = 324, NROW = 729, NNODE = 1 + NCOL + NROW * 4 };

static int L[NNODE], R[NNODE], U[NNODE], D[NNODE], Col[NNODE], RowOf[NNODE];
static int Size[NCOL + 1];
static unsigned char g_grid[81], g_sol[81];
static int g_found, g_limit;
static double g_nodes;
static int chosen[81];

static void cover(int c) {
  R[L[c]] = R[c]; L[R[c]] = L[c];
  for (int i = D[c]; i != c; i = D[i])
    for (int j = R[i]; j != i; j = R[j]) { U[D[j]] = U[j]; D[U[j]] = D[j]; Size[Col[j]]--; }
}
static void uncover(int c) {
  for (int i = U[c]; i != c; i = U[i])
    for (int j = L[i]; j != i; j = L[j]) { Size[Col[j]]++; U[D[j]] = j; D[U[j]] = j; }
  R[L[c]] = c; L[R[c]] = c;
}

static void build() {
  // header node 0, column headers 1..324, circular lists
  for (int c = 0; c <= NCOL; c++) { L[c] = c - 1; R[c] = c + 1; U[c] = D[c] = c; Col[c] = c; Size[c] = 0; }
  L[0] = NCOL; R[NCOL] = 0;
  int n = NCOL + 1;
  for (int r = 0; r < 9; r++) for (int c = 0; c < 9; c++) for (int d = 0; d < 9; d++) {
    int row = (r * 9 + c) * 9 + d, b = (r / 3) * 3 + c / 3;
    int cols[4] = { 1 + r * 9 + c, 1 + 81 + r * 9 + d, 1 + 162 + c * 9 + d, 1 + 243 + b * 9 + d };
    int first = n;
    for (int k = 0; k < 4; k++, n++) {
      int cc = cols[k];
      Col[n] = cc; RowOf[n] = row;
      U[n] = U[cc]; D[n] = cc; D[U[cc]] = n; U[cc] = n; Size[cc]++;
      if (k == 0) { L[n] = R[n] = n; } else { L[n] = n - 1; R[n] = first; R[n - 1] = n; L[first] = n; }
    }
  }
}

static void select_row(int node) {
  cover(Col[node]);
  for (int j = R[node]; j != node; j = R[j]) cover(Col[j]);
}

static void dlx(int k) {
  if (g_found >= g_limit) return;
  if (R[0] == 0) {
    if (g_found == 0) for (int i = 0; i < k; i++) { int row = chosen[i]; g_sol[row / 9] = (unsigned char)(row % 9 + 1); }
    g_found++;
    return;
  }
  int c = R[0];                              // choose the column with the fewest candidates
  for (int j = R[c]; j != 0; j = R[j]) if (Size[j] < Size[c]) c = j;
  if (Size[c] == 0) return;
  cover(c);
  for (int r = D[c]; r != c; r = D[r]) {
    g_nodes += 1;
    chosen[k] = RowOf[r];
    for (int j = R[r]; j != r; j = R[j]) cover(Col[j]);
    dlx(k + 1);
    for (int j = L[r]; j != r; j = L[j]) uncover(Col[j]);
    if (g_found >= g_limit) break;
  }
  uncover(c);
}

extern "C" {
EXPORT("grid_ptr") unsigned char* grid_ptr() { return g_grid; }
EXPORT("solution_ptr") unsigned char* solution_ptr() { return g_sol; }
// Count solutions of the puzzle in the grid buffer (0 = empty, 1..9 = digit), stopping at `limit`.
// Returns the number found (0 when the clues contradict each other). The first solution is left in the solution buffer.
EXPORT("solve") int solve(int limit) {
  build();
  g_found = 0; g_limit = limit < 1 ? 1 : limit; g_nodes = 0;
  for (int i = 0; i < 81; i++) g_sol[i] = 0;
  int placed = 0;
  for (int i = 0; i < 81; i++) {
    int d = g_grid[i];
    if (d < 1 || d > 9) continue;
    int row = i * 9 + (d - 1);
    // find this row's first node by walking the candidate column for its cell
    int c = 1 + i, node = -1;
    for (int r = D[c]; r != c; r = D[r]) if (RowOf[r] == row) { node = r; break; }
    if (node < 0) return 0;                  // that digit conflicts with an earlier clue
    chosen[placed++] = row;
    select_row(node);
  }
  dlx(placed);
  return g_found;
}
EXPORT("nodes") double nodes() { return g_nodes; }
}
