# Spaced repetition

- **SM-2** (Piotr Wozniak, SuperMemo 2, 1987): ease factor and interval; the first two intervals are 1 and 6 days (this app uses 1 and 3 for small decks, see `src/lib/french/srs.ts`). Simple, predictable, easy to test. This is what we use now.
- **FSRS** (Free Spaced Repetition Scheduler, by Jarrett Ye, open source; used in Anki): models memory with stability and difficulty and targets a chosen retention. More accurate than SM-2 with enough review history. Plan: implement behind the same interface so we can switch, and compare on Lenny's own data after a few months. `verify` current parameters before implementing.
- **One interface for every deck**: words, verb forms, chess mistakes, Scrabble words. A card is `{id, due, state}`; a scheduler returns the next state for a grade 0 to 5.
- **Tests**: property tests (interval never negative, ease never below 1.3, a failed card is due within a day, a perfect run increases intervals monotonically).
