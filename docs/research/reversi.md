# Reversi (Othello)

- **Edax** (by Richard Delorme; check its licence before reuse, `verify`): very strong, bitboard-based, alpha-beta with a transposition table and endgame solvers.
- **Bitboards**: a board is two 64-bit integers. Move generation uses shifts in eight directions with edge masks. Fits Rust or C++ compiled to WebAssembly, with BigInt in TypeScript as the fallback.
- **Evaluation ideas for teaching strength**: mobility (number of legal moves), corners, edge stability, frontier discs. Early on, fewer discs is often better, which is the first surprise for learners and a good lesson.
- **Correction layer**: explain why a square is illegal (it flips nothing), and flag moves that hand over a corner.
- **Teaching order**: flipping, legal moves, passing, corners, mobility, edges, parity.
