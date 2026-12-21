# Arrakis Arena

Learn French (A1 to B1) and a dozen board and logic games, the way Paul learned the desert. Installable on a phone, works offline.

Live: https://arrakis-arena.vercel.app

## What is in it

- **Paths** (`/path/chess`, `/path/french`): short lessons that teach, then check. Every wrong move is explained (why it is illegal, with the legal squares shown), weak moves in chess games are flagged with a reason, and everything you get wrong goes to **Drills** (`/drills`) on SM-2 spaced repetition. Chess has 18 lessons, French A1 the first 10.
- **Diary** (`/diary`): a two-minute daily entry with activity filled in, a weekly report, 104 weekly themes for 2027 and 2028, search, a calendar, and Markdown or PDF export.
- **Backup** (`/backup`): everything is stored in IndexedDB on the device. One file backs it up and restores it.
- **Learn French drills** (`/french`): a daily duel on SM-2 spaced repetition, a conjugation engine (présent, passé composé, futur simple, imparfait, 33 verbs), dictation using the browser's French voice, le/la speed rounds, sentence building, XP, ranks and a streak. Progress lives in `localStorage`; export and import from the Progress screen.
- **Games**: chess, Go, Reversi, Sudoku, Minesweeper, 2048, Tower of Hanoi, Memory and Solitaire are playable, each with its laws, how strong players think and daily drills. The rest of the roadmap runs through 2027.
- **Phone app**: a PWA (manifest, icons, service worker). Open the site on a phone and choose Install app or Add to Home screen.

## Develop

```bash
npm install
npm run dev      # http://localhost:3020
npm run typecheck
npm test            # perft, lessons, SRS, backup
npm run build
CHROME=/usr/bin/google-chrome npx playwright test   # after npm run build
```

Next.js 14 (App Router), TypeScript, Tailwind. The French content lives in `src/lib/french/`.

## Android APK

The site is a valid PWA, so an APK can be generated from it with [PWABuilder](https://www.pwabuilder.com): enter the live URL, choose Android, download the package.

## Plan

See `ROADMAP.md` for 2027 and 2028, `DESIGN.md` for the look, and `docs/research/` for what was studied before each game.

## Notes

- Word lists and sentences were written by hand. A native French speaker should skim them once.
- Engines in C++ and Rust (compiled to WASM) are planned for chess and Reversi; the TypeScript versions are the fallback.
