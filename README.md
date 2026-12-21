# Arrakis Arena

Learn French (A1 to B1) and a dozen board and logic games, the way Paul learned the desert. Installable on a phone, works offline.

Live: https://arrakis-arena.vercel.app

## What is in it

- **Paths** (`/path`): chess, French, **machine learning** (11 lessons), **neural networks** (7), **robotics** (9), **data structures** (6), **operating systems** (5), **SQL** (6), **the web** (5), **Java** (5), **quantum computing** (5) and the **Code Lab** (10, how this app is built). Nine interactive labs (gradient descent, perceptron, k-means, Q-learning, PID, A*, Kalman filter, a two-qubit circuit, sorting). The Code Lab quotes this repo's own source, and a test checks every excerpt against the file. Each Path is made of short lessons that teach, then check. short lessons that teach, then check. Every wrong move is explained (why it is illegal, with the legal squares shown), weak moves in chess games are flagged with a reason, and everything you get wrong goes to **Drills** (`/drills`) on SM-2 spaced repetition. Chess has 18 lessons, French A1 the first 10.
- **School** (`/school`): Lenny's home school. Every unit of the CS degree from Year 2 Semester II to Year 4, the AI specialisation (CMT 439, 441, 442, 445) and extra tracks (quantum computing, JavaScript, Java, HTML and CSS, PHP, databases, maths for ML, Python, C/C++/Rust, Git and Linux). Each unit: what it is, why it matters for ML, what to expect, a syllabus checklist, books, YouTube channels, coursework to set yourself, a weekly practice rhythm, and five projects on the difficulty ladder. Syllabi follow what these units usually cover; the official unit outline wins.
- **Difficulty tiers**: every game has five Dune-named levels, Pyon (easy), Fremen, Fedaykin, Sardaukar and Kwisatz Haderach (extreme), each changing the real rules or opponent strength. Lessons and School projects use the same ladder.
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
- Engines: Reversi and Sudoku run C++ compiled to WebAssembly (`engines/`, built by `engines/build.sh` with clang; the `.wasm` files are committed so no compiler is needed to run or test the app). Reversi has a TypeScript twin used as a fallback and as a test oracle. Rust and C++ for chess and Go are still planned. The in-browser engines are C++ because the Rust `wasm32` target could not be installed where they were written; Rust is used for the sandwalker test driver.
- `tools/sudoku_bank.py` regenerates `src/lib/games/sudoku-bank.json`. Run `python3 tools/test_sudoku_bank.py` for its tests.
