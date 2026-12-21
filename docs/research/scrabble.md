# Scrabble (word game)

- **Quackle** (open-source Scrabble engine and analysis tool, GPL; `verify` current licence): move generation with a GADDAG, equity-based evaluation (score plus rack leave), and simulation. The most useful ideas: the *leave* value and post-game analysis that lists the best move for each turn.
- **GADDAG** (Steven Gordon, 1994): a word graph that lets you start from any letter in a word and extend both ways, which makes generating plays through anchor squares fast. Plan: Rust to WebAssembly.
- **Dictionary**: the official tournament word lists are not freely redistributable. Plan: use a freely licensed list for the app and let Lenny supply an official list locally. `TODO(Lenny)`: choose the dictionary.
- **Rules to teach**: valid placements (connected, in one line), premium squares, the bonus for using all seven tiles, blanks, challenges, tile distribution and values for English.
- **Correction layer**: explain why a placement is invalid (not in line, gap, not connected, makes an invalid word and say which one).
- **Learning tools**: two-letter and three-letter word drills, anagram drills, hook drills, all as spaced-repetition cards.
