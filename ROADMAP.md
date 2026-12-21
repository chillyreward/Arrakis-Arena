# Roadmap, 2027 and 2028

Arrakis Arena is my own training ground for two years. This file is the plan; the in-app **Campaign map** (`/roadmap`) mirrors it. Status is updated at the end of every phase. A phase ends with a checkpoint: what works, its tests, screenshots and the live deploy.

Legend: done, in progress, planned.

## Foundations (December 2026, this phase)
- [x] Nine playable games in TypeScript (chess, Go 9x9, Reversi, Sudoku, Minesweeper, 2048, Hanoi, Memory, Solitaire)
- [x] Learn French: spaced repetition, conjugation drill, gender rounds, dictation, sentence building
- [x] Installable PWA that works offline
- [x] Research notes (`docs/research/`), this roadmap, `DESIGN.md`
- [x] Local-first storage in IndexedDB with versioned schema, and one-click backup and restore
- [x] Teaching and correction framework (the Path, lessons, hints, mistakes deck)
- [x] Chess Path: pieces, check, checkmate, special rules, draws, first tactics, with illegal-move explanations and blunder detection
- [x] French A1: first ten lessons
- [x] Machine learning Path (11 lessons), Robotics Path (9 lessons) and seven interactive labs: gradient descent, perceptron, k-means, Q-learning, PID, A*, Kalman filter
- [x] Code Lab Path (10 lessons), taught from this app's own source, with excerpts tested against the files
- [x] Reversi against a C++ bitboard engine compiled to WebAssembly (worker, four levels, TypeScript fallback), tested against published perft numbers
- [x] Sudoku: 120 puzzles graded by technique (Python tool, `tools/sudoku_bank.py`), a C++ Dancing Links solver that verifies each has exactly one solution, and explained hints
- [x] School (`/school`): every unit from Year 2 Semester II to Year 4, the AI specialisation, and extra tracks (quantum computing, JavaScript and TypeScript, Java, HTML and CSS, PHP, databases, maths for ML, Python, C/C++/Rust, Git and Linux). Each has a syllabus checklist, books, channels, self-set coursework, a practice rhythm and five projects
- [x] Paths for neural networks (7 lessons), data structures (6), operating systems (5), SQL (6), the web (5), Java (5), quantum computing (5), with quantum and sorting labs; every worked number is recomputed in tests
- [x] Dune difficulty tiers in every game: Pyon, Fremen, Fedaykin, Sardaukar, Kwisatz Haderach. Go on 9 × 9, 13 × 13 and 19 × 19
- [x] Diary: daily entry, weekly report, 104 unique weekly themes, search and export
- [ ] Android app (Trusted Web Activity) and desktop app (Tauri): 2028

## Q1 2027: chess and French begin
- Chess Path to completion: basic checkmates, opening principles, pawn endings
- Mistakes deck from my own games with spaced repetition
- French A1 complete (lessons 11 to 30)
- Backup file sync to a folder or a Gist I control (optional)

## Q2 2027: Go, Reversi, Sudoku
- Go 9x9 Path with a Rust (WebAssembly) MCTS opponent and a TypeScript fallback
- Reversi and Sudoku teaching Paths (the engines are already in)
- French A1 to A2

## Q3 2027: Scrabble, Solitaire, Spanish
- Scrabble with a GADDAG move generator (Rust to WebAssembly); the thorough one, since it is my weak spot
- Solitaire (Klondike) Path and FreeCell
- French A2
- Spanish A1 begins

## Q4 2027: the rest of the games
- Mahjong (solitaire first, Riichi rules later as a stretch goal)
- Nonograms, Crosswords, Boggle, Jigsaw
- Brain-training tests

## 2028: depth
- Go 13x13 and 19x19
- Chess openings and endgames to an intermediate level
- French B1; Spanish A2 to B1
- Android and desktop apps

## Engines, by language
| Game or tool | Plan | Fallback |
|---|---|---|
| Chess | chess.js now; C++ bitboard engine to WebAssembly | chess.js |
| Go | Rust MCTS to WebAssembly | TypeScript MCTS |
| Reversi | C++ bitboards, alpha-beta, WebAssembly (done) | TypeScript twin |
| Sudoku | C++ Dancing Links, WebAssembly (done); Python puzzle bank | none needed |
| Scrabble | Rust GADDAG | TypeScript |
| Spaced repetition and conjugation | TypeScript now, Rust later if needed | none |
| Offline tools (word lists, puzzles, dictionaries) | Python scripts in `tools/` | n/a |

A WebAssembly engine only replaces its TypeScript version after it passes the same tests.
