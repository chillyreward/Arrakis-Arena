/** The campaign map. Mirrors ROADMAP.md at the repo root; update both together. */
export interface Stage { when: string; title: string; status: "done" | "now" | "planned"; items: string[] }
export const STAGES: Stage[] = [
  { when: "December 2026", title: "Foundations", status: "done", items: ["Nine playable games", "French drills with spaced repetition", "Installable, works offline", "Local storage with one-click backup", "Lessons that correct you: chess (18 lessons) and French A1 (10 lessons)", "Diary with weekly reports", "Research notes, roadmap and design doc", "Machine learning Path (11 lessons) and Robotics Path (9 lessons) with seven interactive labs", "Code Lab Path (10 lessons) taught from this app's own source", "Reversi against a C++ engine (WebAssembly, in a worker), four difficulty levels", "Sudoku with 120 graded puzzles, a Dancing Links solver and explained hints"] },
  { when: "Q1 2027", title: "Chess and French begin", status: "now", items: ["Chess Path: basic mates, opening principles, pawn endings", "Mistakes deck from my own games", "French A1 complete (lessons 11 to 30)"] },
  { when: "Q2 2027", title: "Go, Reversi, Sudoku", status: "planned", items: ["Go 9x9 with a Rust opponent (WebAssembly)", "French A1 to A2"] },
  { when: "Q3 2027", title: "Scrabble, Solitaire, Spanish", status: "planned", items: ["Scrabble with a GADDAG move generator", "Klondike and FreeCell Paths", "French A2", "Spanish A1 begins"] },
  { when: "Q4 2027", title: "The rest of the games", status: "planned", items: ["Mahjong", "Nonograms, Crosswords, Boggle, Jigsaw", "Brain-training tests"] },
  { when: "2028", title: "Depth", status: "planned", items: ["Go on 13x13 and 19x19", "Chess openings and endgames", "French B1, Spanish A2 to B1", "Android and desktop apps"] },
];
