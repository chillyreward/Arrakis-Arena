# Arrakis Arena

A Dune-themed training ground for learning board, card, word and logic games, by Lenny. Goal: fluent in all of them by the end of 2027.

Each game has: **laws** (rules, with a checklist you can tick as you learn them), **how masters think**, **daily drills**, **books**, and a **playable board** where built.

## Playable now (Dec 2026)
Chess (bot, 3 levels), Go 9x9 (bot, area scoring), Reversi, Sudoku (generated, unique solutions), Minesweeper, 2048, Tower of Hanoi, Memory Match, Klondike Solitaire.

## Planned
Scrabble, Mahjong, Nonograms, Crosswords, Boggle, Jigsaw, Riddles. See `/roadmap`.

## Stack and language plan
- Next.js 14 (App Router), TypeScript, Tailwind. Deploy on Vercel.
- TypeScript runs every board today.
- C++ and Rust for strong engines later (chess bitboards, Go MCTS, Scrabble GADDAG). Rust compiles to WASM so the same engine runs in the browser.
- Python for solvers, word lists, and self-play / ML experiments.

## Run
```
npm install
npm run dev   # http://localhost:3020
```
Add a game: put its data in `src/lib/games.ts`, a component in `src/components/games/`, register it in `src/components/games/index.tsx`, set `playable: true`.
