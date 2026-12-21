import type { Lesson, Path, Step } from "./types";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const read = (title: string, body: string, fen?: string, highlight?: string[]): Step => ({ kind: "read", title, body, board: fen ? { fen, highlight } : undefined });
const quiz = (q: string, options: string[], answer: number, why: string, check = false): Step => ({ kind: "quiz", q, options, answer, why, check });

const L: Lesson[] = [
  { id: "chess-01-board", title: "The board", blurb: "Files, ranks and squares.", steps: [
    read("Sixty-four squares", "The board has eight columns, called **files**, lettered a to h from left to right. It has eight rows, called **ranks**, numbered 1 to 8 from White's side. A square is its file then its rank: the white queen starts on d1.", START, ["d1"]),
    { kind: "square", q: "Tap the square e4.", fen: START, target: "e4", why: "File e, rank 4: fifth column from the left, fourth row up.", hints: ["The e-file is the fifth column from the left.", "Count four rows up from White's side.", "It is in the middle of the board, two rows in front of the e-pawn."] },
    { kind: "square", q: "Tap the square a1.", fen: START, target: "a1", why: "a1 is White's bottom-left corner. White's rook starts there.", hints: ["Bottom-left, from White's side."] },
    { kind: "square", q: "Tap the square h8.", fen: START, target: "h8", why: "h8 is the top-right corner, where Black's rook starts.", check: true },
    quiz("What colour is the corner square a1?", ["Dark", "Light"], 0, "a1 is dark. A good check at the start of every game: the light square is always on your right.", true),
  ] },
  { id: "chess-02-rook", title: "The rook", blurb: "Straight lines.", steps: [
    read("Straight lines", "The rook moves any number of squares along a file or a rank. It cannot jump over pieces. Tap the rook to see where it can go.", "4k3/8/8/8/3R4/8/8/4K3 w - - 0 1", ["d4"]),
    { kind: "move", q: "Capture the black pawn with your rook.", fen: "4k3/8/8/3p4/8/8/3R4/4K3 w - - 0 1", accept: { type: "to", squares: ["d5"] }, why: "Rooks capture the way they move: the pawn on d5 is on the same file, with nothing in between.", hints: ["The pawn is straight up the d-file.", "Nothing stands between the rook and the pawn."] },
    { kind: "move", q: "Capture the rook on a8 with your rook, all the way across the board.", fen: "r3k3/8/8/8/8/8/8/R3K3 w - - 0 1", accept: { type: "to", squares: ["a8"] }, why: "A rook can travel the whole length of a file if the path is clear. This also gives check along the eighth rank.", check: true },
    quiz("A white rook is on a1 and a white pawn on a3. Can the rook go to a5?", ["Yes", "No, it cannot jump over the pawn"], 1, "Rooks never jump. Only the knight does.", true),
  ] },
  { id: "chess-03-bishop", title: "The bishop", blurb: "Diagonals, one colour for ever.", steps: [
    read("Diagonals", "The bishop moves any number of squares along a diagonal. It stays on the colour of square it started on for the whole game. That is why each side has two bishops: one light-squared, one dark-squared.", "4k3/8/8/8/3B4/8/8/4K3 w - - 0 1", ["d4"]),
    { kind: "move", q: "Capture the pawn on e5 with your bishop.", fen: "4k3/8/8/4p3/8/8/8/B3K3 w - - 0 1", accept: { type: "to", squares: ["e5"] }, why: "The long diagonal a1 to h8: b2, c3 and d4 are empty, so the bishop reaches e5.", hints: ["Follow the long diagonal from a1.", "The pawn is on that diagonal."] },
    quiz("Which square can a bishop starting on c1 reach one day?", ["d1", "d2", "c2", "b1"], 1, "c1 is a dark square, and so is d2. A bishop can never leave its colour.", true),
  ] },
  { id: "chess-04-queen", title: "The queen", blurb: "Rook plus bishop.", steps: [
    read("The strongest piece", "The queen moves like a rook and a bishop together: any distance along a file, a rank or a diagonal. It is worth about nine pawns, so do not lose it for free.", "4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1", ["d4"]),
    { kind: "move", q: "Capture the pawn on c3 with your queen.", fen: "4k3/8/8/8/8/2p5/8/Q3K3 w - - 0 1", accept: { type: "to", squares: ["c3"] }, why: "Diagonal from a1 through b2 to c3.", hints: ["Think of the queen as a bishop here."] },
    quiz("The queen moves like which two pieces combined?", ["Rook and knight", "Rook and bishop", "Bishop and king", "Knight and bishop"], 1, "Rook and bishop. Not the knight: the queen never jumps.", true),
  ] },
  { id: "chess-05-knight", title: "The knight", blurb: "The jumper.", steps: [
    read("The L-shape", "The knight moves two squares one way and one square across, forming an L. It is the only piece that jumps over others. It always lands on the opposite colour from where it started.", "4k3/8/8/8/3N4/8/8/4K3 w - - 0 1", ["d4"]),
    { kind: "move", q: "Develop the knight from b1 to c3, over the pawns.", fen: START, accept: { type: "san", moves: ["Nc3"] }, why: "b1 to c3: two squares up and one across. The pawns in front of it do not matter, because knights jump.", hints: ["Two up, one to the right.", "The knight jumps, so the pawns do not block it."] },
    { kind: "move", q: "Capture the pawn on e4 with your knight.", fen: "4k3/8/8/8/4p3/8/3N4/4K3 w - - 0 1", accept: { type: "to", squares: ["e4"] }, why: "d2 to e4: two up, one across.", check: true },
  ] },
  { id: "chess-06-king", title: "The king", blurb: "One step, never into danger.", steps: [
    read("The king", "The king moves one square in any direction. It is the piece you must protect: losing it loses the game. A king may never move to a square the enemy attacks, and two kings may never stand next to each other.", "8/8/8/8/3K4/8/8/7k w - - 0 1", ["d4"]),
    { kind: "move", q: "Capture the undefended pawn on e5 with your king.", fen: "k7/8/8/4p3/4K3/8/8/8 w - - 0 1", accept: { type: "to", squares: ["e5"] }, why: "Nothing protects the pawn, so the king may take it.", hints: ["The pawn is directly in front of your king."] },
    { kind: "move", q: "Try to walk the king to d5, next to the black king on c6... it will not let you.", fen: "8/8/2k5/8/4K3/8/8/8 w - - 0 1", accept: { type: "tryIllegal", from: "e4", to: "d5" }, why: "d5 is next to the black king, so it is attacked. Kings can never be adjacent.", hints: ["Tap the king, then tap d5."] },
  ] },
  { id: "chess-07-pawn", title: "The pawn", blurb: "Forward, capturing diagonally.", steps: [
    read("The pawn", "A pawn moves one square straight forward. From its starting square it may move two. It captures one square diagonally forward, never straight ahead. Pawns never move backwards.", START, ["e2"]),
    { kind: "move", q: "Push your e-pawn two squares.", fen: START, accept: { type: "san", moves: ["e4"] }, why: "From its starting rank a pawn may advance two squares.", hints: ["Tap the pawn on e2 and see its dots."] },
    { kind: "move", q: "Capture the black pawn on d5 with your e-pawn.", fen: "4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1", accept: { type: "to", squares: ["d5"] }, why: "Pawns capture diagonally forward.", check: true },
    quiz("A pawn has an enemy piece directly in front of it. Can it capture it?", ["Yes", "No, pawns capture diagonally"], 1, "It is blocked. A pawn only captures on the two squares diagonally ahead.", true),
  ] },
  { id: "chess-08-value", title: "What pieces are worth", blurb: "Trade wisely.", steps: [
    read("Piece values", "As a guide: pawn 1, knight 3, bishop 3, rook 5, queen 9. The king cannot be traded. When you capture, count what you win and what you may lose in return."),
    quiz("Which trade is good for you?", ["Your rook for their pawn", "Your knight for their rook", "Your queen for their bishop", "Your bishop for their pawn"], 1, "A knight (3) for a rook (5) wins two points.", true),
    { kind: "move", q: "Both black pieces are undefended. Take the more valuable one.", fen: "6k1/3n4/8/8/r2R4/8/8/4K3 w - - 0 1", accept: { type: "to", squares: ["a4"] }, why: "A rook (5) is worth more than a knight (3). Take it before it takes yours.", miss: "Legal, but there is a bigger prize: the rook is worth 5, the knight only 3.", hints: ["Count: rook 5, knight 3."], check: true },
  ] },
  { id: "chess-09-check", title: "Check", blurb: "Attacking the king.", steps: [
    read("Check", "When a piece attacks the enemy king, that is check. The player in check must respond at once. Giving check is not winning by itself, but it forces the reply.", "4k3/8/8/8/8/8/R7/4K3 w - - 0 1", ["a2"]),
    { kind: "move", q: "Give check with your rook.", fen: "4k3/8/8/8/8/8/R7/4K3 w - - 0 1", accept: { type: "check" }, why: "The rook now attacks the king along a line.", hints: ["Put the rook on the same rank or file as the king, with nothing between."] },
    { kind: "move", q: "Give check with your bishop.", fen: "4k3/8/8/8/B7/8/8/4K3 w - - 0 1", accept: { type: "check" }, why: "On the diagonal a4 to e8, a bishop on b5 attacks the king.", check: true },
  ] },
  { id: "chess-10-escape", title: "Escaping check", blurb: "Move, capture or block.", steps: [
    read("Three ways out", "If you are in check you must do one of three things: **move the king** to a safe square, **capture** the attacker, or **block** the line with another piece (a knight check cannot be blocked)."),
    { kind: "move", q: "You are in check. Move the king to safety.", fen: "4r1k1/8/8/8/8/8/8/4K3 w - - 0 1", accept: { type: "any" }, why: "Any legal move gets you out of check; the app only lets you play the ones that do.", hints: ["The rook attacks along the e-file. Step off it."] },
    { kind: "move", q: "Capture the rook that is giving check.", fen: "R3r1k1/8/8/8/8/8/8/4K3 w - - 0 1", accept: { type: "capture", square: "e8" }, why: "Your rook on a8 sees the black rook on e8: take it, and your king is safe.", miss: "That gets out of check, but the task is to capture the checking piece.", hints: ["Look along the eighth rank."] },
    { kind: "move", q: "Block the check with your bishop.", fen: "4r1k1/8/8/8/8/8/3B4/4K3 w - - 0 1", accept: { type: "to", squares: ["e3"], from: "d2" }, why: "The bishop steps between the rook and the king: the check is blocked.", miss: "That is legal, but the task is to block with the bishop.", check: true },
  ] },
  { id: "chess-11-mate", title: "Checkmate", blurb: "The end of the game.", steps: [
    read("Checkmate", "Checkmate is check with no escape: the king cannot move to safety, the attacker cannot be captured and the line cannot be blocked. The game is over and the side giving mate wins."),
    { kind: "move", q: "Find the checkmate (the back-rank mate).", fen: "6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", accept: { type: "mate" }, why: "The black king is boxed in by its own pawns. Ra8 is check and nothing can answer it.", hints: ["The black king's own pawns take away its escape squares.", "Use the rook on the eighth rank."] },
    { kind: "move", q: "Mate with the queen. Your king helps by protecting her.", fen: "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1", accept: { type: "mate" }, why: "Qg7 is protected by the king, so the black king cannot take it.", hints: ["The queen must be protected by your king so it cannot be captured."] },
    { kind: "move", q: "Black has just played a careless opening. Find the mate in one.", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", accept: { type: "mate" }, why: "Qxf7 is protected by the bishop on c4. This is the 'scholar's mate' pattern.", hints: ["Which black square is defended only by the king?", "Your bishop on c4 looks at f7."], check: true },
  ] },
  { id: "chess-12-castling", title: "Castling", blurb: "King safety in one move.", steps: [
    read("Castling", "Once per game each side may castle: the king moves two squares towards a rook and the rook jumps over to the other side of it. Conditions: neither piece has moved, the squares between are empty, the king is not in check, and the king does not pass through or land on an attacked square.", "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", ["e1", "a1", "h1"]),
    { kind: "move", q: "Castle.", fen: "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", accept: { type: "castle" }, why: "Tap the king, then the square two to its side.", hints: ["Move the king two squares sideways."] },
    { kind: "move", q: "The black rook attacks f1. Castle on the side that is still allowed.", fen: "4k3/8/8/8/8/8/5r2/R3K2R w KQ - 0 1", accept: { type: "castle" }, why: "Queenside is fine. Kingside would pass through f1, which the rook attacks.", miss: "Not castling. Try the long side.", hints: ["Try the short side first. The app will tell you what is wrong."], check: true },
  ] },
  { id: "chess-13-enpassant", title: "En passant", blurb: "The special pawn capture.", steps: [
    read("En passant", "If a pawn moves two squares and lands beside an enemy pawn, that enemy pawn may capture it as if it had moved only one square. You must do it on the very next move or lose the chance.", "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", ["d5", "e5"]),
    { kind: "move", q: "Black has just played d7-d5. Capture it en passant.", fen: "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1", accept: { type: "enpassant" }, why: "Your pawn lands on d6, and the black pawn on d5 is removed.", hints: ["Capture as if the black pawn had moved only to d6."], check: true },
  ] },
  { id: "chess-14-promotion", title: "Promotion", blurb: "A pawn becomes a queen.", steps: [
    read("Promotion", "A pawn that reaches the far rank must become a queen, rook, bishop or knight of its own colour. Almost always you choose the queen.", "4k3/P7/8/8/8/8/8/4K3 w - - 0 1", ["a7", "a8"]),
    { kind: "move", q: "Promote your pawn.", fen: "4k3/P7/8/8/8/8/8/4K3 w - - 0 1", accept: { type: "promote" }, why: "A queen on a8 even gives check along the eighth rank.", hints: ["Move the pawn to the last rank, then choose a piece."] },
    { kind: "move", q: "Promote to give checkmate.", fen: "k7/2P5/1K6/8/8/8/8/8 w - - 0 1", accept: { type: "mate" }, why: "c8=Q is check, and every escape square is covered by your king and queen.", check: true },
  ] },
  { id: "chess-15-draws", title: "Stalemate and draws", blurb: "How a game is drawn.", steps: [
    read("Stalemate", "If the player to move has no legal move and is **not** in check, the game is a draw. It is the most common way to throw away a won game. Other draws: threefold repetition, the fifty-move rule (fifty moves each with no pawn move or capture), and positions where neither side can mate (king against king, king and bishop against king, king and knight against king)."),
    { kind: "move", q: "Find the mate, and do not stalemate Black.", fen: "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1", accept: { type: "mate" }, why: "Qh7 is protected by the king. Many other queen moves leave Black with no move and no check: stalemate.", hints: ["Black's king must have a legal move or be in check after your move.", "Check, with your king protecting the queen."], check: true },
    quiz("Black is not in check and has no legal move. What is the result?", ["Black loses", "A draw by stalemate", "White loses", "The game continues"], 1, "That is stalemate: a draw.", true),
    quiz("Which of these is a draw by insufficient material?", ["King and rook against king", "King and bishop against king", "King and two pawns against king", "King and queen against king"], 1, "A lone bishop cannot give checkmate. Rooks, queens and pawns can win.", true),
  ] },
  { id: "chess-16-fork", title: "Tactic: the fork", blurb: "One piece, two targets.", steps: [
    read("The fork", "A fork is a single move that attacks two or more pieces at once. Knights are the great forkers, because their attack pattern is so unusual that it is easy to miss.", "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1", ["b5"]),
    { kind: "move", q: "Fork the king and the rook with your knight.", fen: "r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1", accept: { type: "san", moves: ["Nc7+"] }, why: "Nc7 gives check and also attacks the rook on a8. The king must move, and you take the rook.", hints: ["Which square attacks both e8 and a8?", "It is on the seventh rank."], check: true },
  ] },
  { id: "chess-17-pin", title: "Tactic: the pin", blurb: "A piece that cannot move.", steps: [
    read("The pin", "A pin is when a piece cannot move because it would expose a more valuable piece behind it. An **absolute** pin is against the king: moving the piece would be illegal."),
    { kind: "move", q: "Pin the knight to the king with your bishop.", fen: "4k3/3n4/8/8/8/8/4B3/4K3 w - - 0 1", accept: { type: "to", squares: ["b5"] }, why: "The bishop on b5 looks through the knight on d7 at the king on e8.", hints: ["Which diagonal passes through d7 and e8?"] },
    { kind: "move", q: "Black to move. Try to move the pinned knight to f6.", fen: "4k3/3n4/8/1B6/8/8/8/4K3 b - - 0 1", accept: { type: "tryIllegal", from: "d7", to: "f6" }, why: "The knight is pinned: moving it would leave the king in check.", hints: ["Tap the knight, then tap f6."], check: true },
  ] },
  { id: "chess-18-skewer", title: "Tactic: the skewer", blurb: "A pin in reverse.", steps: [
    read("The skewer", "A skewer attacks a valuable piece that must move, exposing a less valuable (or equally valuable) piece behind it. Check a king along a line and win what stands behind it."),
    { kind: "move", q: "Skewer the king and the queen with your rook.", fen: "3q4/3k4/8/8/8/8/8/R3K3 w - - 0 1", accept: { type: "san", moves: ["Rd1+"] }, why: "The king must step off the d-file, and then Rxd8 wins the queen.", hints: ["Put the rook on the d-file with check."], check: true },
  ] },
];

export const CHESS_PATH: Path = { id: "chess", name: "Chess", tagline: "From the first move to the first tactic.", lessons: L };
