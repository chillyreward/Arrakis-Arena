# Chess

## Open-source engines and tools worth reading
- **lichess** (server, AGPL-3.0): puzzle generation, analysis, opening explorer. Its puzzles are mined from real games; the idea we copy is *tactics taken from positions that actually happened*, and ours come from the learner's own games.
- **chessground** (lichess's board UI, GPL-3.0): how a good board handles drag, premoves, legal-move dots and animation. We write our own board, but copy the interaction ideas.
- **scalachess** (lichess's rules library, AGPL-3.0): a clean reference for rules edge cases.
- **Stockfish** (GPL-3.0): alpha-beta with iterative deepening, a transposition table, move ordering, null-move pruning and late move reductions. NNUE for evaluation. We do not need this strength for teaching.
- **chess.js** (BSD-2-Clause): the rules engine we use now. Tested with perft in `tests/perft.test.ts`.

## Move generation
- Bitboards with magic bitboards are the standard fast approach (`verify` details when we write the C++/Rust engine).
- **perft** (count leaf nodes to depth N from a position) is the standard correctness test. Known values: start position 20, 400, 8902, 197281 for depths 1 to 4; the "Kiwipete" position 48, 2039, 97862 for depths 1 to 3.

## Teaching order we use
1. How pieces move (rook, bishop, queen, knight, king, pawn), one per lesson, with captures.
2. Check, escaping check, checkmate.
3. Special rules: castling (all conditions), en passant, promotion.
4. Draws: stalemate, repetition, fifty-move rule, insufficient material.
5. Basic tactics: forks, pins, skewers, discovered attacks.
6. Basic checkmates: queen, two rooks, king and rook.
7. Opening principles, then pawn endings.

## Correction layer design
- **Illegal move explanation** is rule-based: classify the attempted move (wrong geometry for the piece, path blocked, capturing own piece, leaves king in check, castling condition failed, pawn moving backwards or capturing straight) and give one sentence.
- **Blunder detection**: compare the played move to the best move at a shallow search depth. If the material swing is large, say why in words (the piece that is now attacked and undefended, or the mate that was missed).

## Reading list lives in the app library
Capablanca, *Chess Fundamentals*; Chernev, *Logical Chess: Move by Move*; Silman, *How to Reassess Your Chess*. See `src/lib/games.ts`.
