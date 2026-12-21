# Sudoku

- **Dancing Links** (Donald Knuth, *Dancing Links*, 2000): Algorithm X for exact cover with doubly-linked lists. A Sudoku is an exact cover problem with 324 constraints. Used here for a fast solver, a uniqueness check and a generator (remove clues while the solution stays unique). Plan: C or Rust to WebAssembly, TypeScript fallback.
- **Human techniques, in teaching order**: naked and hidden singles, pointing pairs and box-line reduction, naked and hidden pairs and triples, X-wing, swordfish, then chains (`verify` the names used by different sources).
- **Grading** puzzles by the hardest technique needed is more honest than counting clues.
- **Correction layer**: when the learner enters a wrong digit, say which row, column or box already holds it. Offer a hint that names the technique and the cell, not the digit.
