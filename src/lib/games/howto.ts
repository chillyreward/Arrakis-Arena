// Plain-language guides shown above every board: what you are trying to do, what to press,
// what the marks on the board mean, and the first thing to aim for. No Dune words here on purpose:
// the flavour lives elsewhere on the page; this part has to be clear on a first visit.

export type HowTo = {
  goal: string;
  steps: string[];
  legend?: { mark: string; means: string }[];
  first: string;
  mistake?: string;
};

export const HOWTO: Record<string, HowTo> = {
  chess: {
    goal: "Trap the other king so it cannot escape capture (checkmate). You play White and move first.",
    steps: [
      "Tap one of your pieces. The squares it can move to light up.",
      "Tap a lit square to move there. Landing on an enemy piece captures it.",
      "The bot answers straight away. Read its move before you plan yours.",
      "If your king is attacked (check), your next move must get it out of danger.",
    ],
    legend: [
      { mark: "♙ ♘ ♗ ♖ ♕ ♔", means: "pawn, knight, bishop, rook, queen, king" },
      { mark: "a–h, 1–8", means: "column letters and row numbers, so e4 means column e, row 4" },
    ],
    first: "Move a centre pawn two squares (e2 to e4), bring out a knight, then castle your king to safety.",
    mistake: "Moving the queen out early. Minor pieces first, queen later.",
  },
  go: {
    goal: "Surround more empty space than your opponent. You are Black and play first; White gets 6.5 points (komi) for going second.",
    steps: [
      "Tap a point where the lines cross to place a stone. Stones never move after that.",
      "A stone or a connected group is captured when every empty point touching it is filled by the other colour.",
      "Pass when there is nothing useful left. Two passes in a row end the game and it is scored.",
      "Start on 9 × 9. The bigger boards are for practising shape.",
    ],
    legend: [
      { mark: "caps", means: "how many stones each side has captured" },
      { mark: "+ 6.5", means: "komi, White's head start for moving second" },
    ],
    first: "Play near the corners first, then the sides, then the centre. Corners need the fewest stones to claim space.",
    mistake: "Chasing single stones. Build your own walls instead.",
  },
  reversi: {
    goal: "Finish with more discs of your colour on the board. You are dark and move first.",
    steps: [
      "The orange dots are the only squares you can play.",
      "A move must trap one or more light discs in a straight line between your new disc and another dark disc.",
      "Every trapped disc flips to dark. Lines can run across, up and down, or diagonally.",
      "If you have no legal move, your turn is skipped. The game ends when neither side can move.",
    ],
    legend: [{ mark: "orange dot", means: "a legal move for you right now" }],
    first: "Corners can never be flipped back, so aim for them. Avoid the squares right next to an empty corner.",
    mistake: "Flipping as many discs as possible early. Fewer discs in the middle game often means more choices later.",
  },
  sudoku: {
    goal: "Fill every empty square with a digit 1 to 9 so each row, each column and each 3 × 3 box has every digit exactly once.",
    steps: [
      "Tap an empty square to select it. Its row, column and box shade so you can see what it must agree with.",
      "Tap a digit at the bottom to write it. Erase clears it.",
      "Press Pen to switch to Notes and jot small candidate digits in a square while you are unsure. Press it again to go back.",
      "Stuck? On easier levels, Hint points at a square that can be proved and says why.",
    ],
    legend: [
      { mark: "white digits", means: "given at the start, they cannot change" },
      { mark: "blue digits", means: "yours" },
      { mark: "red digit", means: "a clash or a wrong digit (on levels with checking)" },
    ],
    first: "Pick a digit, say 5, and scan each box for the one square where a 5 can go. Then do the same for the next digit.",
    mistake: "Guessing. Every puzzle here can be finished by logic alone.",
  },
  minesweeper: {
    goal: "Open every square that is not a mine.",
    steps: [
      "Tap a square to open it. Your first tap is always safe.",
      "A number tells you how many mines touch that square, including diagonals.",
      "Long-press, right-click, or turn on Flag mode to mark a square you know is a mine.",
      "Tap an open number whose mines are all flagged to open all its other neighbours at once.",
    ],
    legend: [
      { mark: "1–8", means: "mines touching this square" },
      { mark: "⚑", means: "your flag" },
      { mark: "✹", means: "a mine (game over)" },
    ],
    first: "Look for a 1 that touches only one closed square: that square is the mine. Flag it, then open everything else around the 1.",
    mistake: "Guessing before you have read every number on the edge of the open area.",
  },
  "2048": {
    goal: "Slide the tiles and merge equal numbers until you make a 2048 tile.",
    steps: [
      "Swipe (or press an arrow key) to slide every tile as far as it goes in that direction.",
      "Two tiles with the same number that collide merge into one tile worth their sum.",
      "After every move a new 2 or 4 appears in an empty square.",
      "The game ends when the board is full and nothing can merge.",
    ],
    first: "Pick one corner, say bottom-left, and keep your biggest tile there. Mostly swipe down and left.",
    mistake: "Swiping up when your big tile is at the bottom. It pulls the big tile out of its corner.",
  },
  hanoi: {
    goal: "Move the whole stack from the left peg to the right peg.",
    steps: [
      "Tap a peg to pick up its top disc.",
      "Tap another peg to put the disc down there.",
      "A disc can never sit on a smaller disc.",
      "Minimum shows the fewest moves possible. Try to match it.",
    ],
    first: "With an odd number of discs, move the smallest disc to the right peg first; with an even number, to the middle peg.",
    mistake: "Forgetting the smallest disc. It moves on every second turn, always in the same direction round the pegs.",
  },
  memory: {
    goal: "Find every matching pair of cards in as few moves as possible.",
    steps: [
      "Tap a card to turn it over, then tap a second card.",
      "If the two match, they stay face up. If not, they turn back over.",
      "Remember where each card was. That memory is the whole game.",
    ],
    first: "Turn over cards in order, row by row, so you know which ones you have already seen.",
    mistake: "Tapping a random card when you already know where its partner is.",
  },
  solitaire: {
    goal: "Move all 52 cards onto the four foundation piles (the A squares), each suit from Ace up to King.",
    steps: [
      "Tap a card, then tap the pile you want to move it to.",
      "On the seven table piles, cards go down in number and alternate colour: a black 6 on a red 7.",
      "Only a King (or a stack starting with a King) can go into an empty table pile.",
      "Tap a card twice to send it straight to its foundation. Tap the face-down deck to turn over new cards.",
    ],
    legend: [
      { mark: "A", means: "an empty foundation, waiting for that suit's Ace" },
      { mark: "Pass", means: "how many times you have gone through the deck" },
    ],
    first: "Move every Ace and 2 to the foundations as soon as you see them, then turn over the face-down cards in the longest piles first.",
    mistake: "Emptying a table pile when you have no King ready to put there.",
  },
  scrabble: {
    goal: "Score more points than the bot by building words on the board from your seven tiles.",
    steps: [
      "Tap one of your tiles, then tap a square to place it. Tap a placed tile to take it back.",
      "All the tiles you place in one turn must be in one straight line and join the words already there.",
      "The first word must cover the centre star.",
      "Press Play. Recall returns your tiles, Exchange swaps some for new ones, Pass skips your turn.",
    ],
    legend: [
      { mark: "2L / 3L", means: "double or triple the letter on that square" },
      { mark: "2W / 3W", means: "double or triple the whole word" },
      { mark: "small number", means: "points for that letter" },
      { mark: "★", means: "the centre square; the first word must touch it" },
    ],
    first: "Look for short words that land a high-value letter (J, Q, X, Z) on a 2L or 3L square.",
    mistake: "Opening a 3W square for the bot. If your word lets the next word reach one, think twice.",
  },
  mahjong: {
    goal: "Clear every tile from the board by removing identical pairs.",
    steps: [
      "Tap a free tile, then tap another free tile with the same face. Both disappear.",
      "A tile is free when no tile sits on top of it and its left side or its right side is open. Blocked tiles look darker.",
      "Open pairs tells you how many matches you can make right now.",
      "If you get stuck, Shuffle rearranges the tiles that are left (limited uses).",
    ],
    legend: [
      { mark: "1–9 with ●", means: "the sand suit" },
      { mark: "1–9 with ▮", means: "the water suit" },
      { mark: "1–9 with ✦", means: "the spice suit" },
      { mark: "N E S W", means: "the four winds" },
      { mark: "red ◆, green ◆, white ◇", means: "the three dragons; red and green are different tiles" },
    ],
    first: "Before each match, check which tiles it frees. Prefer the match that frees the most.",
    mistake: "Matching the first pair you see when a third identical tile is also open. Pick the pair that frees the fourth.",
  },
  nonograms: {
    goal: "Shade squares to reveal a hidden picture, using the numbers as clues.",
    steps: [
      "The numbers beside each row and above each column give the lengths of the shaded runs in that line, in order.",
      "Between two runs there is always at least one empty square.",
      "Tap or drag to shade with Fill. Use Cross out to mark squares you know are empty.",
      "A clue turns grey when its line is complete.",
    ],
    legend: [
      { mark: "3 1", means: "a run of 3 shaded squares, then a gap, then 1 shaded square" },
      { mark: "0", means: "nothing in this line is shaded" },
      { mark: "✕", means: "your note that a square is empty" },
    ],
    first: "Start with the biggest clues. In a row of 8 with the clue 6, the middle 4 squares must be shaded wherever the run starts.",
    mistake: "Shading a square because it might fit. Shade only what you can prove.",
  },
  crossword: {
    goal: "Fill every white square so each word matches its clue.",
    steps: [
      "Tap a square to select its word. The clue appears above the grid.",
      "Type the letters. The cursor moves along the word by itself.",
      "Tap the same square again to switch between the across word and the down word.",
      "Check shows which letters are wrong. Reveal word fills in the selected word. Both are on easier levels only.",
    ],
    legend: [{ mark: "(5)", means: "the answer has 5 letters" }],
    first: "Do the short words first. Their letters give you a start on the long ones that cross them.",
  },
  boggle: {
    goal: "Find as many words as you can in the letter grid before the timer runs out.",
    steps: [
      "Drag across letters that touch each other, including diagonally, then let go to submit the word.",
      "Each letter square can be used once per word. Words need 3 letters or more.",
      "You can also type a word in the box and press Enter.",
      "Finish ends the round. On most levels it then shows the words you missed.",
    ],
    legend: [
      { mark: "Qu", means: "counts as the two letters Q and U" },
      { mark: "3–4 letters", means: "1 point; 5 = 2, 6 = 3, 7 = 5, 8 or more = 11" },
    ],
    first: "Look for common endings like -ING, -ED and -ER, and plurals: if you found RAIN, check for RAINS.",
  },
  jigsaw: {
    goal: "Put every piece in its place to complete the picture.",
    steps: [
      "Drag a piece from the tray below onto the frame.",
      "When you drop it close to its right spot, it snaps in and locks.",
      "The faint picture in the frame (on easier levels) shows where things go.",
    ],
    first: "Do the border first: pieces with a flat edge go on the outside. Then fill in by colour, sky first.",
  },
  "brain-test": {
    goal: "Short tests of memory, speed and attention. Pick one with the buttons, play a round, try to beat your own score.",
    steps: [
      "Riddles: read carefully, type an answer. Hint gives a nudge, Show gives the answer.",
      "Reaction: wait for the colour change, then tap as fast as you can.",
      "Digit span: remember the digits shown, then type them back. Each round adds one digit.",
      "Stroop: press the button for the ink colour, not the word you read.",
      "Mental maths: answer as many sums as you can in 60 seconds. N-back: say whether the item matches the one N steps back.",
    ],
    first: "Do Digit span and N-back a few days in a row. Those two improve the most with practice.",
  },
};
