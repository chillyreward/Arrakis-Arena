import type { TierId } from "./tiers";
/** What each tier changes in each game. Shown under the picker and on the game page, so a tier is never a mystery. */
export const GAME_LEVELS: Record<string, Record<TierId, string>> = {
  chess: {
    pyon: "The bot looks one move ahead and often picks a loose move. Take-backs allowed.",
    fremen: "One move ahead, a little sharper. Take-backs allowed.",
    fedaykin: "Two moves ahead, rarely careless. Take-backs allowed.",
    sardaukar: "Three moves ahead, nearly always its best move. No take-backs.",
    kwisatz: "Three moves ahead, always its best move. No take-backs and no warnings about weak moves.",
  },
  go: {
    pyon: "The bot plays almost at random. Learn captures and liberties.",
    fremen: "It captures when it can and threatens your stones, with plenty of noise.",
    fedaykin: "The same instincts with little noise.",
    sardaukar: "It also rescues its own stones in atari and avoids self-atari.",
    kwisatz: "Sardaukar strength, and the bot starts with two stones already on the board.",
  },
  reversi: {
    pyon: "The engine looks 1 move ahead. Hints on.",
    fremen: "2 moves ahead. Hints on.",
    fedaykin: "4 moves ahead. Hints on.",
    sardaukar: "7 moves ahead, perfect play in the last 12 empties. No hints.",
    kwisatz: "10 moves ahead, perfect play in the last 16 empties. No hints.",
  },
  sudoku: {
    pyon: "Puzzles that only need singles. Hints, checking and red mistakes on.",
    fremen: "Puzzles that need pairs or locked candidates. All aids on.",
    fedaykin: "Puzzles that need more than that. All aids on.",
    sardaukar: "Hard puzzles. No hints and no check; wrong digits are not marked.",
    kwisatz: "Hard puzzles, no aids at all, and three wrong digits end the attempt.",
  },
  minesweeper: {
    pyon: "9 × 9, 10 mines.",
    fremen: "12 × 12, 24 mines.",
    fedaykin: "16 × 16, 40 mines (the classic intermediate board).",
    sardaukar: "30 × 16, 99 mines (the classic expert board).",
    kwisatz: "30 × 20, 145 mines. Denser than expert.",
  },
  "2048": {
    pyon: "5 × 5 board, reach 2048, undo allowed.",
    fremen: "4 × 4, reach 2048, undo allowed.",
    fedaykin: "4 × 4, reach 2048, no undo.",
    sardaukar: "4 × 4, reach 4096, no undo, and 4s appear more often.",
    kwisatz: "4 × 4, reach 8192, no undo, 4s appear more often.",
  },
  hanoi: {
    pyon: "3 discs. Any number of moves.",
    fremen: "4 discs.",
    fedaykin: "5 discs.",
    sardaukar: "6 discs, and you must finish in the minimum 63 moves.",
    kwisatz: "8 discs, minimum 255 moves, and one extra move ends the attempt.",
  },
  memory: {
    pyon: "6 pairs, and a 3-second look at every card first.",
    fremen: "8 pairs.",
    fedaykin: "10 pairs.",
    sardaukar: "12 pairs, and cards turn back faster.",
    kwisatz: "18 pairs, cards turn back very fast.",
  },
  solitaire: {
    pyon: "Draw one, unlimited passes through the stock, undo allowed.",
    fremen: "Draw one, unlimited passes, no undo.",
    fedaykin: "Draw three, unlimited passes.",
    sardaukar: "Draw three, three passes through the stock.",
    kwisatz: "Draw three, one pass. Most deals cannot be won; that is the point.",
  },
};
