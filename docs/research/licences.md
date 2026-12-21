# Licences

The repository is public. Rules of thumb:
- Reading an open-source engine to learn its design is always fine.
- Copying its code means following its licence. GPL and AGPL code (Stockfish, chessground, lichess, Leela Zero) would require this repository to be released under a compatible licence and to carry licence and credit files.
- Permissive code (MIT, BSD, Apache) can be used with its notice kept: chess.js (BSD-2-Clause), KataGo (MIT), ts-fsrs (MIT, `verify`).
- We write our own engines. If Stockfish WASM is ever used for analysis, it goes in as a separate, credited, GPL-licensed component and the decision is recorded here.
- Closed apps are never decompiled and their assets are never copied. We study their behaviour from the outside.
- Books: we list them and link to them; only public-domain texts are shown inside the app.

| Component | Used now | Licence |
|---|---|---|
| chess.js | Yes (rules) | BSD-2-Clause |
| Dexie | Yes (local database) | Apache-2.0 (`verify`) |
| Fonts (Inter, Cormorant Garamond, JetBrains Mono via Fontsource) | Yes | SIL OFL 1.1 |
