export type House = "Atreides" | "Fremen" | "Harkonnen" | "Bene Gesserit" | "Mentat" | "Spacing Guild";

export interface Game {
  slug: string;
  name: string;
  house: House;
  tagline: string;
  dune: string; // how Paul would approach it
  laws: string[]; // the rules, in order of importance
  thinking: string[]; // how strong players think
  drills: string[]; // what to practise
  books: { title: string; by: string }[];
  playable: boolean;
  phase: 1 | 2 | 3 | 4; // 1 = playable now
  due: string; // target quarter
  engine: string; // language plan
}

export const HOUSES: Record<House, { color: string; creed: string }> = {
  Atreides: { color: "#3b6fd8", creed: "Lead with honour, calculate in silence." },
  Fremen: { color: "#d2691e", creed: "Own the ground. Waste nothing." },
  Harkonnen: { color: "#8c8c8c", creed: "Take every edge. Never trust a quiet board." },
  "Bene Gesserit": { color: "#a06bd1", creed: "Read the other mind before it moves." },
  Mentat: { color: "#4fb59a", creed: "Compute. Then compute what you missed." },
  "Spacing Guild": { color: "#e6cfa3", creed: "Find the path through folded space." },
};

export const GAMES: Game[] = [
  {
    slug: "chess", name: "Chess", house: "Mentat",
    tagline: "The board is a prediction engine. Learn to run it in your head.",
    dune: "Paul is trained as a Mentat: a human computer who holds many futures at once. Chess is exactly that. Every move forks the future, and your skill is how wide and how deep you can see before you commit.",
    laws: [
      "Two players, White moves first. Each turn you move one piece; you cannot pass.",
      "Bishops slide diagonally, rooks slide in straight lines, queens do both. Knights jump in an L and are the only piece that can jump.",
      "Kings step one square. You may never leave your own king in check; checkmate (check with no escape) ends the game.",
      "Pawns move forward one square (two from their start), capture one square diagonally, and promote on the last rank.",
      "Special moves: castling (king and rook, neither moved, no check, no pieces between), en passant (a pawn captures a pawn that just moved two squares past it).",
      "Draws: stalemate (no legal move, not in check), threefold repetition, fifty moves without a capture or pawn move, insufficient material.",
    ],
    thinking: [
      "Before every move, ask what your opponent threatens, then what you threaten, then what the board wants.",
      "Check forcing moves first: checks, captures, threats. Calculate them to the end before anything quiet.",
      "Develop knights before bishops, castle early, fight for the centre, do not move a piece twice in the opening without reason.",
      "Count material in points: pawn 1, knight 3, bishop 3, rook 5, queen 9. Then count activity, which matters as much.",
    ],
    drills: ["Ten tactics puzzles a day.", "Play one slow game and write down every move you were unsure about.", "Learn king and pawn endings before opening theory."],
    books: [
      { title: "Chess Fundamentals", by: "Capablanca" },
      { title: "Logical Chess: Move by Move", by: "Chernev" },
      { title: "How to Reassess Your Chess", by: "Silman" },
      { title: "The Seven Deadly Chess Sins", by: "Rowson" },
      { title: "The Life and Games of Mikhail Tal", by: "Tal" },
    ],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript now. C++ engine (bitboards, alpha-beta) in phase 2, Rust to WASM after.",
  },
  {
    slug: "go", name: "Go", house: "Fremen",
    tagline: "Surround, do not destroy. A game of territory and patience.",
    dune: "The Fremen do not conquer the desert; they live inside it and make every square count. Go is the same. You win by owning more ground, one patient stone at a time, and by knowing when to leave a fight alone.",
    laws: [
      "Black and White alternate placing one stone on an intersection. Stones never move once placed.",
      "A group lives by its liberties: empty points adjacent to it. Fill the last liberty and the group is captured and removed.",
      "Suicide is forbidden: you may not play where your own stone would have no liberties, unless it captures.",
      "Ko: you may not recreate the previous board position. Play elsewhere first.",
      "Two separate eyes make a group unconditionally alive.",
      "The game ends when both pass. Score by area: stones on the board plus empty points you surround, plus komi for White.",
    ],
    thinking: [
      "Corners first, then sides, then centre: corners are easiest to secure.",
      "Connect when in doubt. Cut when the cut gains something.",
      "Never reinforce a strong group. Play where the board is open.",
      "Always count liberties in a fight: who is a move ahead wins the capturing race.",
    ],
    drills: ["Play 9x9 until captures are instinct.", "Do ten life-and-death problems a day.", "Review where you played too slow."],
    books: [
      { title: "Lessons in the Fundamentals of Go", by: "Kageyama" },
      { title: "Graded Go Problems for Beginners, Vol. 1", by: "Kano" },
      { title: "The Master of Go", by: "Kawabata" },
      { title: "Tesuji", by: "Ishigure" },
    ],
    playable: true, phase: 1, due: "Q2 2027", engine: "TypeScript now. Rust engine (Monte Carlo tree search) to WASM in phase 2.",
  },
  {
    slug: "reversi", name: "Reversi (Othello)", house: "Harkonnen",
    tagline: "Loyalty flips. The last move decides who owns the board.",
    dune: "The Harkonnens win by turning your allies against you. Reversi is that: every placement flips enemy discs to your side, and an early lead is a trap. Take fewer discs, keep more options.",
    laws: [
      "Black starts. You must place a disc so that it brackets one or more enemy discs in a straight line (row, column or diagonal) against another of your discs.",
      "All bracketed enemy discs flip to your colour.",
      "If you have no legal move you pass. If neither player can move, the game ends.",
      "Most discs when the board fills or play ends wins.",
    ],
    thinking: [
      "Corners cannot be flipped. Fight for them and never give them away.",
      "Mobility beats disc count: fewer discs in the middle game usually means more legal moves.",
      "Avoid the squares next to empty corners (the X and C squares).",
      "Aim to leave your opponent with only bad moves.",
    ],
    drills: ["Play against a greedy bot and beat it by playing fewer discs.", "Count moves available for both sides each turn."],
    books: [{ title: "Othello: From Beginner to Master", by: "Various" }, { title: "Reversi and Go Bang", by: "Berkeley" }],
    playable: true, phase: 1, due: "Q1 2027", engine: "C++ bitboard engine (alpha-beta, exact endgame) compiled to WebAssembly and run in a worker, with a TypeScript fallback.",
  },
  {
    slug: "sudoku", name: "Sudoku", house: "Mentat",
    tagline: "Pure logic. No guessing, only elimination.",
    dune: "A Mentat does not guess. Sudoku is Mentat practice: take what is given, remove what is impossible, and what remains is the answer.",
    laws: [
      "Fill every cell with 1 to 9.",
      "Each row, each column and each 3x3 box contains every digit exactly once.",
      "A well-formed puzzle has exactly one solution.",
    ],
    thinking: [
      "Scan for singles: a cell with only one candidate (naked single) or a digit with only one cell in a unit (hidden single).",
      "Use pairs and triples: if two cells share the same two candidates, no other cell in that unit can hold them.",
      "Pointing and claiming: if a digit in a box is confined to one line, remove it from the rest of that line.",
      "If you must guess, you missed a technique.",
    ],
    drills: ["One puzzle per day with pencil marks.", "Time yourself only after you are accurate."],
    books: [{ title: "Mensa Guide to Solving Sudoku", by: "Longo and Gordon" }, { title: "Extreme Sudoku For Dummies", by: "Stuart and Heron" }],
    playable: true, phase: 1, due: "Q1 2027", engine: "Puzzle bank built offline by a Python tool and graded by technique; a C++ Dancing Links solver (WebAssembly) checks every puzzle has one solution.",
  },
  {
    slug: "minesweeper", name: "Minesweeper", house: "Fremen",
    tagline: "Read the sand. Know where the worm is before it moves.",
    dune: "A Fremen reads the desert by the way the sand moves. Minesweeper is reading numbers to know where danger sleeps, then crossing without a footstep on the wrong square.",
    laws: [
      "Reveal a square. If it is a mine you lose.",
      "A number says how many of its eight neighbours are mines.",
      "Zero reveals neighbours automatically.",
      "Flag squares you know are mines. Clear all safe squares to win.",
    ],
    thinking: [
      "A number equal to its hidden neighbours: all are mines.",
      "A number already satisfied by flags: every other neighbour is safe.",
      "Compare adjacent numbers (1-2 patterns) to find forced squares.",
      "When forced to guess, pick the square with the lowest mine probability, not the closest.",
    ],
    drills: ["Beginner in under 30 seconds with no wrong flags.", "Learn the 1-2-1 and 1-2-2-1 patterns."],
    books: [{ title: "Probability and games of chance (any intro text)", by: "Various" }],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript. Probability solver in Python/Rust later.",
  },
  {
    slug: "2048", name: "2048", house: "Atreides",
    tagline: "Merge, grow, never run out of room.",
    dune: "Every Atreides budget matters: water, spice, soldiers. 2048 is resource management under pressure. Merge small things so you always have space for the next.",
    laws: [
      "Slide all tiles in one direction. Equal neighbouring tiles merge into their sum.",
      "After each move a new 2 or 4 appears in a random empty cell.",
      "You win by making 2048. You lose when no move is possible.",
    ],
    thinking: [
      "Keep your largest tile in a corner and never move it out.",
      "Build a snake: descending values along one edge and across.",
      "Use only three directions. The fourth is for emergencies.",
    ],
    drills: ["Reach 2048 three times using the corner strategy."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript. Expectimax in Rust later.",
  },
  {
    slug: "hanoi", name: "Tower of Hanoi", house: "Spacing Guild",
    tagline: "Recursion in wood and sand.",
    dune: "The Guild folds space by thinking recursively: solve a smaller problem, then the whole. Hanoi teaches that in one puzzle.",
    laws: [
      "Three pegs, a stack of discs on the first, largest at the bottom.",
      "Move one disc at a time, only the top disc of a peg.",
      "Never place a larger disc on a smaller one.",
      "Goal: move the whole stack to another peg. Minimum moves for n discs is 2^n - 1.",
    ],
    thinking: [
      "To move n discs: move n-1 to the spare peg, move the biggest, move n-1 on top.",
      "The smallest disc moves every second turn, always in the same direction cycle.",
    ],
    drills: ["Solve 3 discs in 7, 4 in 15, 5 in 31 moves.", "Write the recursive function from memory."],
    books: [
      { title: "The Tower of Hanoi: Myths and Maths", by: "Hinz, Klavzar, Petr" },
      { title: "The Liar Paradox and the Towers of Hanoi", by: "Danesi" },
    ],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript now. Python and Rust solvers as recursion practice.",
  },
  {
    slug: "memory", name: "Memory Match", house: "Bene Gesserit",
    tagline: "Remember everything you see, once.",
    dune: "The Bene Gesserit are trained in perfect recall. Turn two cards, keep both positions forever.",
    laws: ["Flip two cards per turn.", "If they match they stay face up; if not, they flip back.", "Clear all pairs in the fewest moves."],
    thinking: ["Build a mental map by region.", "Always flip an unseen card first; it gives you information free of risk."],
    drills: ["Clear 16 cards in 20 moves or fewer."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript.",
  },
  {
    slug: "solitaire", name: "Solitaire (Klondike)", house: "Bene Gesserit",
    tagline: "Patience as a discipline.",
    dune: "The Litany against Fear is patience in words. Solitaire is patience in cards: move slowly, uncover what is hidden, never rush a free move.",
    laws: [
      "Seven tableau piles, building down in alternating colours. Only a king may fill an empty column.",
      "Four foundations build up by suit from ace to king.",
      "Flip cards from the stock to the waste. This implementation turns one card at a time.",
      "Win by moving all 52 cards to the foundations.",
    ],
    thinking: [
      "Prioritise moves that reveal face-down cards.",
      "Do not empty a column unless you have a king to put in it.",
      "Do not rush aces and twos to foundations if they are needed to hold up other cards.",
    ],
    drills: ["Track how often a deal is winnable and play for the reveal first."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript. Python solver to measure winnable deals.",
  },
  {
    slug: "scrabble", name: "Scrabble", house: "Bene Gesserit",
    tagline: "Words as weapons. Chakobsa for the desert tongue.",
    dune: "Language is power in Dune: Chakobsa, Galach, the Voice. Scrabble is training in vocabulary and parity of scoring: the best word is rarely the longest.",
    laws: [
      "Seven tiles on your rack. Words must connect to those on the board, reading left to right or top to bottom.",
      "Premium squares multiply letters or whole words; the first word covers the centre star.",
      "Using all seven tiles earns a 50-point bonus (a bingo).",
      "A challenged word that is not in the dictionary comes off and you lose the turn.",
    ],
    thinking: [
      "Learn the two-letter words first: they unlock tight boards.",
      "Keep a balanced rack: good letters like S, blanks, E, R. Dump duplicates.",
      "Block the board or open it based on whether you lead.",
    ],
    drills: ["Memorise the 107 two-letter words.", "Anagram a rack of seven letters daily."],
    books: [
      { title: "Everything Scrabble", by: "Edley and Williams" },
      { title: "Word Freak", by: "Fatsis" },
      { title: "The Official Scrabble Puzzle Book", by: "Edley" },
      { title: "The Rise of Scrabble in Kenya", by: "Matte" },
    ],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript anchor-based move generator over a trie (the Appel-Jacobson method); SCOWL word list built by a Python tool. A Rust GADDAG is the next step.",
  },
  {
    slug: "mahjong", name: "Mahjong Solitaire", house: "Harkonnen",
    tagline: "Clear the stacked tiles in matching pairs.",
    dune: "The Harkonnens never take the easy prize first. In Mahjong solitaire the obvious pair can bury the tile you need later.",
    laws: ["Remove two identical tiles at a time.", "A tile can move only if nothing is on top of it and its left or right side is open.", "Clear the board to win; you lose when no open pair remains."],
    thinking: ["Open long rows from the ends, and free tall stacks early.", "If three of a face are open, think about which pair leaves the fourth reachable.", "Prefer moves that free new tiles over moves that free none."],
    drills: ["Play one Fedaykin deal without hints.", "Before each move, say which tiles it frees."],
    books: [{ title: "Mahjong for Dummies", by: "Jiang" }, { title: "The Complete Book of Mah Jongg", by: "Lo" }],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript. Deals are built backwards from a full board, so every one is solvable; a depth-first solver checks them in tests.",
  },
  {
    slug: "nonograms", name: "Nonograms", house: "Mentat",
    tagline: "Numbers draw pictures.",
    dune: "Clues at the edge, a picture inside: pure Mentat deduction.",
    laws: ["Row and column numbers say the lengths of consecutive filled runs.", "Runs are separated by at least one empty cell."],
    thinking: ["Overlap: big runs fix cells in the middle.", "Work row and column alternately."],
    drills: ["One 10x10 per day."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript line solver (dynamic programming). Only puzzles it finishes are shown, so each has one logical solution.",
  },
  {
    slug: "crossword", name: "Crosswords", house: "Bene Gesserit",
    tagline: "Lateral language.",
    dune: "Sideways thinking: the answer is the word the clue is hiding.",
    laws: ["Fill the grid with answers that cross.", "Clues give numbers and lengths."],
    thinking: ["Fill the sure ones first.", "Use crossings to test uncertain words."],
    drills: ["One quick crossword per day."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript freeform grid builder over Arena's own clue bank.",
  },
  {
    slug: "boggle", name: "Boggle", house: "Fremen",
    tagline: "Find paths through chaos, fast.",
    dune: "Words as paths across a grid of sand: speed and pattern recognition under a clock.",
    laws: ["Link adjacent letters (including diagonals) without reusing a letter.", "Words are three letters or more."],
    thinking: ["Scan for common endings: -ING, -ED, -ER, -S."],
    drills: ["Timed three-minute rounds."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript trie solver finds every word on the board; boards are rerolled until they have enough everyday words.",
  },
  {
    slug: "jigsaw", name: "Jigsaw", house: "Spacing Guild",
    tagline: "Part to whole.",
    dune: "The Guild assembles routes from fragments; so does a jigsaw.",
    laws: ["Interlock pieces to rebuild the picture."],
    thinking: ["Edges first, then colour clusters."],
    drills: ["A 500-piece puzzle a month."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript: pictures painted by code on a canvas, pieces cut as SVG paths.",
  },
  {
    slug: "brain-test", name: "Riddles and Brain Tests", house: "Bene Gesserit",
    tagline: "Riddles, reaction, memory span, Stroop, mental maths and n-back.",
    dune: "The Gom Jabbar test: the obvious answer kills you.",
    laws: ["Read carefully. Question each assumption."],
    thinking: ["List what you assumed. Remove one."],
    drills: ["Three riddles a day."],
    books: [],
    playable: true, phase: 1, due: "Q1 2027", engine: "TypeScript. Riddles written for Arena, plus five timed cognitive tests.",
  },
];

export const bySlug = (s: string) => GAMES.find((g) => g.slug === s);
