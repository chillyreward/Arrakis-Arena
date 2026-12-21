# Go

- **KataGo** (MIT): AlphaZero-style self-play with extra features (score estimates, multiple board sizes and rules). Useful idea for teaching: it reports *score lead*, not only win rate, so "you lost 4 points here" is a lesson.
- **Leela Zero** (GPL-3.0): open reimplementation of AlphaGo Zero.
- **MCTS** (Monte Carlo tree search): the pre-neural approach and still good enough for a small-board teaching opponent. Plan: Rust to WebAssembly, 9x9 first.
- **Rules to teach carefully**: liberties and capture, suicide, ko (simple ko first, superko later), two eyes, seki, area scoring (our default), territory scoring, komi (`verify` the common komi for 9x9 before shipping).
- **Correction layer**: illegal-move reasons (occupied point, suicide, ko), and "this group has one liberty" warnings before a blunder.
- **Teaching order**: capture, liberties, atari, escaping, connecting, eyes, life and death, ko, scoring, then 13x13 and 19x19.
