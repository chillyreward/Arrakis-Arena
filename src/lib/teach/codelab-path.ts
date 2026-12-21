import type { Lesson, Path } from "./types";
import { code, order, quiz, read, type } from "./dsl";

/**
 * The Code Lab: how Arrakis Arena itself works, taught from its own source.
 * Every excerpt that names a `file` is checked against that file by tests/codelab.test.ts, so the lessons cannot drift from the code.
 */
const MOVES = `
static u64 moves(u64 P, u64 O) {
  u64 empty = ~(P | O), m = 0;
  for (int d = 0; d < 8; d++) {
    u64 x = shift(P, d) & O;
    x |= shift(x, d) & O; x |= shift(x, d) & O; x |= shift(x, d) & O; x |= shift(x, d) & O; x |= shift(x, d) & O;
    m |= shift(x, d) & empty;
  }
  return m;
}`;
const SHIFT = `
static const u64 NOT_A = 0xfefefefefefefefeULL;  // clears column 0 after a move east or diagonal-east
static const u64 NOT_H = 0x7f7f7f7f7f7f7f7fULL;  // clears column 7 after a move west or diagonal-west`;
const SEARCH = `
static int search(u64 P, u64 O, int depth, int alpha, int beta, bool passed) {
  if (g_stop) return 0;
  if (++g_nodes > g_limit) { g_stop = true; return 0; }
  u64 mm = moves(P, O);
  if (!mm) {
    if (passed || !moves(O, P)) return 100 * (pop(P) - pop(O));  // game over: exact result
    return -search(O, P, depth, -beta, -alpha, true);
  }
  if (depth <= 0) return evaluate(P, O);
  u64 list[32]; int n = order(P, O, mm, list);
  int best = -INF;
  for (int i = 0; i < n; i++) {
    u64 f = flips(P, O, list[i]);
    int v = -search(O & ~f, P | f | list[i], depth - 1, -beta, -alpha, false);
    if (g_stop) return 0;
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}`;
const COVER = `
static void cover(int c) {
  R[L[c]] = R[c]; L[R[c]] = L[c];
  for (int i = D[c]; i != c; i = D[i])
    for (int j = R[i]; j != i; j = R[j]) { U[D[j]] = U[j]; D[U[j]] = D[j]; Size[Col[j]]--; }
}
static void uncover(int c) {
  for (int i = U[c]; i != c; i = U[i])
    for (int j = L[i]; j != i; j = L[j]) { Size[Col[j]]++; U[D[j]] = j; D[U[j]] = j; }
  R[L[c]] = c; L[R[c]] = c;
}`;
const SCHED = `
export function schedule(s: SrsState | undefined, grade: number, today = dayStr()): SrsState {
  const g = Math.max(0, Math.min(5, Math.round(grade)));
  const c = s ?? freshState(today);
  let { ef, n, interval, lapses } = c;
  if (g < 3) { n = 0; interval = 1; lapses += 1; }
  else {
    n += 1;
    interval = n === 1 ? 1 : n === 2 ? 3 : Math.max(1, Math.round(interval * ef));
    ef = Math.max(1.3, ef + 0.1 - (5 - g) * (0.08 + (5 - g) * 0.02));
  }
  return { ef, n, interval, lapses, seen: c.seen + 1, due: addDays(today, interval) };
}`;
const RUSTTEST = `
#[sandwalker::test]
fn adds_to_cart(page: &sandwalker::Page) -> sandwalker::Result<()> {
    page.goto("http://localhost:3000")?;
    page.click("text=Add to cart")?;
    page.locator("#cart-count").expect_text("1")?;
    Ok(())
}`;
const BUILD = `
clang++ --target=wasm32 -O3 -std=c++17 -fno-exceptions -fno-rtti -fno-threadsafe-statics \\
    -nostdlib -ffreestanding -Wall -Wextra \\
    -Wl,--no-entry -Wl,--export-memory -Wl,--strip-all -Wl,-z,stack-size=262144 \\
    -o "$OUT/$name.wasm" "$name.cpp"`;

export const CODELAB_EXCERPTS: { file: string; src: string }[] = [
  { file: "engines/reversi.cpp", src: MOVES }, { file: "engines/reversi.cpp", src: SHIFT }, { file: "engines/reversi.cpp", src: SEARCH },
  { file: "engines/sudoku.cpp", src: COVER }, { file: "src/lib/srs/scheduler.ts", src: SCHED }, { file: "engines/build.sh", src: BUILD },
];

const L: Lesson[] = [
  {
    id: "cl-1", title: "How Arena is built", blurb: "The whole machine in one page: what runs where, and why there is no server.",
    steps: [
      read("A fortress with no gate", "Arrakis Arena is a **static web app**. There is no server of ours and no account. Everything you do (games played, lessons passed, the diary, drill cards) is saved in your own browser, in a database called **IndexedDB**, and you can export it all to a file and import it back.\n\nThat choice is called **local-first**. The price is that your data lives on one device unless you carry the backup file across. The reward is that the app works on a plane, costs nothing to run, cannot leak a password database that does not exist, and will still work in 2028 even if hosting changes."),
      read("The layers", "**Interface**: Next.js (App Router) with React and TypeScript, styled with Tailwind. **Rules and teaching**: plain TypeScript functions with no screen in them, so they can be tested without a browser. **Storage**: Dexie, a thin wrapper over IndexedDB. **Engines**: small C++ programs compiled to WebAssembly (WASM) for the heavy thinking: the Reversi searcher and the Sudoku solver. **Tools**: Python scripts that run once on your laptop to prepare data (the Sudoku puzzle bank). **Tests**: Vitest for logic, Playwright for the real app in a browser.\n\nThe golden rule: **keep the thinking out of the screen code.** A function that takes a board and returns moves is easy to test and easy to port to another language. A button that contains the rules is neither."),
      quiz("Why is the rule 'no game logic inside React components' useful?", ["Logic in plain functions can be tested without a browser and reused elsewhere", "React cannot run loops", "It makes the page download faster", "It stops other developers reading the code"], 0, "Pure functions need no screen to test, and the same function can later run in a worker, in WASM, or on another platform. Components stay thin."),
      quiz("Where does your progress live?", ["In your browser's IndexedDB, with a file backup you control", "On Arena's server", "In a cookie that expires daily", "In the service worker's cache"], 0, "Arena has no server. IndexedDB holds the data, and Export writes it to a file so you can move or restore it."),
      type("What do we call the design where data lives on the user's own device first? Type two words joined by a hyphen.", ["local-first", "local first", "localfirst"], "Local-first software keeps the primary copy of your data on your device and works without a network.", ["It is also the name of a famous approach: the opposite of cloud-first."]),
    ],
  },
  {
    id: "cl-2", title: "Why C++, Rust and Python", blurb: "Three languages, three jobs. What each is good at, and where each one lives in this project.",
    steps: [
      read("Pick the language for the job", "**TypeScript** runs everywhere a browser does, so the interface and the simple logic use it. **C++** is the language of chess and Go engines for decades; it gives control over memory and speed, and clang can compile it to WebAssembly. **Rust** gives the same speed with a compiler that refuses whole families of bugs (use-after-free, data races) before the program runs; Arena's browser driver, sandwalker, is Rust. **Python** is the fastest way to write a one-off tool, so the Sudoku puzzle bank is made by a Python script and its output is committed as plain JSON.\n\nThe point of the Code Lab is not that one language wins. It is that **you can read a problem and know which tool it wants**."),
      read("An honest note about Rust here", "In this repository the in-browser engines are C++, not Rust. The reason is practical: building Rust for the browser needs the `wasm32-unknown-unknown` target, which could not be downloaded in the build environment used to write this. C++ compiled with clang worked there. Rust is used where it was available: the native test driver. Moving an engine to Rust later is a fair exercise, and the TypeScript twin plus the test suite will tell you immediately whether the port is right."),
      quiz("A one-off script that builds a JSON file of Sudoku puzzles once, on your laptop. Which language fits best?", ["Python", "C++ compiled to WASM", "Rust compiled to WASM", "Assembly"], 0, "Nothing here needs the browser or extreme speed, and Python is fastest to write and change. The output (JSON) is what the app ships."),
      quiz("Which problem most wants C++ or Rust over TypeScript?", ["Searching millions of Reversi positions per second", "Showing a button", "Saving a diary entry", "Choosing a colour"], 0, "Game-tree search is a tight loop run millions of times. Compiled code with bit operations and no garbage collector is far faster there."),
      quiz("What does Rust's compiler check that C++'s does not?", ["Ownership and borrowing, which rules out use-after-free and data races", "Whether your algorithm is correct", "Whether the code is fast", "Spelling of variable names"], 0, "Rust's borrow checker enforces ownership rules at compile time. It cannot tell whether your algorithm is right, which is why tests still matter.", undefined, true),
    ],
  },
  {
    id: "cl-3", title: "One program, many platforms", blurb: "A web app, an installable app, an Android app and a desktop app from one codebase.",
    steps: [
      read("The ladder", "**1. Website.** Anyone with a browser can open it. **2. PWA** (progressive web app): a web manifest plus a **service worker** that caches the app's files, so it installs to the home screen and runs offline. Arena is here today. **3. Android app**: a **Trusted Web Activity** (TWA) wraps the same site in a thin native shell so it can sit in the Play Store; it still runs your web code. **4. Desktop app**: **Tauri** wraps the site in the operating system's own web view with a small Rust core, so a Windows or Mac build is a few megabytes, not hundreds.\n\nEach step reuses the code below it. That is the answer to 'how does one program run on many platforms': you pick a **portable layer** (here, the web platform and WebAssembly) and put thin native shells around it."),
      read("Why WebAssembly is the portable layer for engines", "WASM is a compact instruction format that every modern browser runs at close to native speed, in a sandbox. You compile C++ once to a `.wasm` file and the same file runs on a phone, a laptop and in Node for tests. Here is the real build command from this repo. Read the flags: `-nostdlib -ffreestanding` mean no C library at all, so the engine does its own tiny bit of work with static arrays. That is what keeps the files at a few kilobytes.", { code: [code("bash", BUILD, "engines/build.sh builds each engine", "engines/build.sh")] }),
      quiz("What lets Arena open with no internet after the first visit?", ["A service worker caching the app's files", "A database server on your laptop", "The Play Store", "WebAssembly"], 0, "The service worker intercepts requests and answers from its cache. WebAssembly is about speed and portability, not offline use."),
      quiz("What does a Trusted Web Activity ship?", ["Your existing website inside a thin Android shell", "A rewrite in Kotlin", "A native C++ engine only", "A server"], 0, "A TWA displays your site full-screen in Chrome's engine, so you do not write a second app."),
      order("Put these in the order a Reversi engine travels from source to your screen.", ["write C++", "compile to WASM", "ship the .wasm file", "browser loads it", "call best_move"], "You write and compile once, ship the file, and the browser instantiates it and calls its exported functions.", ["Compile before you ship."]),
    ],
  },
  {
    id: "cl-4", title: "Bitboards", blurb: "A whole Reversi board in one 64-bit number, and all legal moves in a few shifts.",
    steps: [
      read("64 squares, 64 bits", "A Reversi board has 64 squares. A 64-bit integer has 64 bits. So one number can say which squares hold your discs: **bit i is 1 if square i is yours**. You keep two numbers, yours (P) and the opponent's (O). Empty squares are the ones in neither: `~(P | O)`.\n\nWhy bother? A bitwise operation on all 64 squares happens in **one CPU instruction**. Instead of looping over squares to find legal moves, you move whole boards at once."),
      read("Shifting a board", "To look at every square's neighbour to the east, shift the whole board left by 1 bit. The trap: a disc on the right edge would wrap around to the left edge of the next row. So after an east shift, mask off column 0; after a west shift, mask off column 7. These are the two masks in the source:", { code: [code("cpp", SHIFT, "Edge masks stop moves wrapping round the board", "engines/reversi.cpp")] }),
      read("All legal moves at once", "A move is legal if, in some direction, there is a run of the opponent's discs starting next to an empty square and ending at one of yours. Start from your discs, step one square in the direction (`shift(P, d) & O`: opponent discs adjacent to yours), then extend through more opponent discs, up to six steps. Finally step once more and keep only empty squares. Do that for all 8 directions and OR the results together:", { code: [code("cpp", MOVES, "Legal-move generation for the whole board, with no per-square loop", "engines/reversi.cpp")] }),
      quiz("Why does the code mask with NOT_A after shifting east?", ["A disc on the right edge would otherwise wrap onto the left edge of the next row", "To make the number smaller", "To count discs", "To avoid negative numbers"], 0, "Squares are numbered row by row, so shifting the bit past column 7 lands in column 0 of the next row. Clearing column 0 after an east shift removes those wrapped bits.", ["Think about the last bit of a row."], true),
      quiz("How many times does the inner extension run per direction after the first step?", ["5", "1", "8", "64"], 0, "Five more extensions follow the first step, so a run of up to six opponent discs is found. That is the longest run that can sit between your disc and an empty square on a row of eight.", ["Count the |= shift lines."]),
      type("A board is 64 squares and a bitboard is a 64-bit number. How many squares can one bitwise AND test at once? Type the number.", ["64"], "A bitwise AND acts on all 64 bits in parallel, so it tests all 64 squares in one instruction.", ["As many as there are bits."]),
    ],
  },
  {
    id: "cl-5", title: "Negamax and alpha-beta", blurb: "How an engine looks ahead, and how it skips almost all of the work.",
    steps: [
      read("Looking ahead", "To choose a move, imagine playing it, then imagine the opponent's best reply, then your best reply to that, down to some **depth**, and score the position at the bottom. This is **minimax**: you pick the move that maximises your score, the opponent picks the one that minimises it.\n\nIn a game where one side's gain is the other's loss (a **zero-sum** game) there is a neat trick: the opponent's score for a position is just the negative of yours, so you can write one function that always maximises and flip the sign when you call it for the other side. That is **negamax**, and you can see it in the `-search(...)` calls below."),
      read("Alpha-beta: refusing to look at hopeless moves", "Suppose you have already found a move worth +4 to you. Now you start examining another move and find the opponent has a reply that holds you to +1. You do not need to see their other replies: that move is already worse than the one you have, so **cut it off**. alpha is the best score you are guaranteed so far; beta is the best the opponent will allow. When alpha ≥ beta, stop. The cut-off is the `break` in the loop.\n\nAlpha-beta returns **exactly the same answer** as plain minimax. It only skips work that cannot change the result. How much it skips depends on move ordering: look at the best move first and almost everything else is cut.", { code: [code("cpp", SEARCH, "The complete Reversi search: game-over check, pass handling, negamax, alpha-beta cut", "engines/reversi.cpp")] }),
      quiz("What does alpha-beta change about the result compared with plain minimax?", ["Nothing: same move, fewer positions examined", "It finds a slightly worse move but faster", "It only works for chess", "It searches deeper automatically"], 0, "Cut-offs only remove branches that provably cannot affect the choice, so the value at the root is identical.", undefined, true),
      quiz("With about 10 legal moves per position, plain minimax to depth 6 examines 10^6 = 1,000,000 leaf positions. With perfect move ordering, how many leaves does alpha-beta need? (The Knuth and Moore result is b^⌈d/2⌉ + b^⌊d/2⌋ − 1.)", ["1,999", "1,000,000", "60", "500,000"], 0, "With b = 10 and d = 6: 10^3 + 10^3 − 1 = 1,999. Real engines do not get perfect ordering, but good ordering gets close, which is why searching about twice as deep is possible in the same time.", ["Plug into the formula."]),
      quiz("In the code, what does `return -search(O, P, depth, -beta, -alpha, true);` do when the current player has no move but the game is not over?", ["The opponent moves again from the same position, with the sign and window flipped", "It ends the game", "It restarts the search at depth 0", "It evaluates the position"], 0, "A pass hands the move to the opponent. The same depth is kept (a pass is not a move) and `passed = true` so that two passes in a row end the game."),
      order("Order the steps inside one search call, as the code does them.", ["check the stop flag", "generate legal moves", "handle pass or game over", "try each move recursively", "cut off when alpha reaches beta"], "Stop early if told to, find moves, deal with a position that has none, search each move with the signs flipped, and break out once the window closes.", ["Cheap checks come first."]),
    ],
  },
  {
    id: "cl-6", title: "Proving the engine right", blurb: "Perft, a twin to compare against, and why a fast wrong engine is worse than a slow right one.",
    steps: [
      read("You cannot eyeball an engine", "An engine can play plausible-looking games and still have a subtle bug in how it flips discs at the edge. The standard cure is **perft** (performance test): count every sequence of legal moves from the start position to a fixed depth, and compare the totals with published numbers. If one move is wrongly allowed or missed anywhere in the tree, the count is off.\n\nFor Reversi from the standard start the counts at depths 1 to 8 are 4, 12, 56, 244, 1,396, 8,200, 55,092 and 390,216. Arena's tests assert all of them against the C++ engine."),
      read("A twin and a property", "Two more weapons. A **twin**: a slow, obviously-correct TypeScript version of the same rules, written independently. The tests play 30 random games and require the C++ and TypeScript versions to agree on every legal move and every flip. And a **property**: a statement that must hold for any input. Example: 'the engine's best move is always one of its legal moves', or 'with a node limit set, the search stops at about that many nodes'."),
      quiz("From the standard Reversi start position, how many legal moves does Black have?", ["4", "2", "8", "12"], 0, "Perft(1) = 4. Perft(2) = 12 follows because each of Black's four moves leaves White three replies.", ["It is the first number in the list."], true),
      quiz("Perft(2) = 12 and perft(3) = 56. On average, how many legal moves does a position after two moves have?", ["56 / 12 ≈ 4.67", "56 / 4 = 14", "12 × 4 = 48", "56 − 12 = 44"], 0, "There are 12 positions after two plies and 56 after three, so each has on average 56 / 12 ≈ 4.67 legal moves.", ["Divide the later count by the earlier."]),
      quiz("Why test against a slow TypeScript twin as well as perft?", ["Perft proves move counts; the twin also checks which squares flip and the search result", "Perft is too slow to run", "TypeScript is more accurate", "Tests need two languages"], 0, "A bug can flip the wrong discs yet still produce the right number of moves. Comparing flips and search results against an independent implementation catches that."),
      type("What is the name of the test that counts every legal move sequence to a fixed depth? One word.", ["perft"], "Perft counts leaf positions at a fixed depth and compares with known totals.", ["Short for performance test."]),
    ],
  },
  {
    id: "cl-7", title: "The maths of remembering", blurb: "How the spaced-repetition scheduler picks tomorrow's cards, with its real source.",
    steps: [
      read("Forgetting is a curve", "A memory fades roughly exponentially, but each time you recall it **just before** it would have gone, it lasts longer. A spaced-repetition scheduler exploits that: show a card, ask how it went (a grade from 0 to 5), then set the next review further out each time you succeed.\n\nArena uses the classic **SM-2** rule. Each card holds an **ease factor** ef (starts at 2.5), a success streak n, and an interval in days. After a success: the first interval is 1 day, the second 3 days, and after that the **interval multiplies by ef**. A grade under 3 counts as a lapse: streak resets and the card returns tomorrow.", { code: [code("ts", SCHED, "The whole scheduler", "src/lib/srs/scheduler.ts")] }),
      quiz("A card starts fresh (ef 2.5) and you grade it 5 three times in a row. What is the interval after the third review?", ["8 days", "3 days", "7 days", "22 days"], 0, "Intervals: 1 day, then 3 days. On the third success ef has risen to 2.7 (+0.1 per grade-5 review), so the interval is round(3 × 2.7) = round(8.1) = 8.", ["Work out ef after two successes first."], true),
      quiz("What does a grade of 4 do to the ease factor?", ["Nothing: +0.1 − 1 × (0.08 + 0.02) = 0", "Raises it by 0.1", "Lowers it by 0.14", "Resets it to 2.5"], 0, "For g = 4, (5 − g) = 1 so the change is 0.1 − 1 × (0.08 + 1 × 0.02) = 0.1 − 0.10 = 0."),
      quiz("Why does the code clamp ef to at least 1.3?", ["So intervals never stop growing: below about 1.3 a hard card would be shown almost daily forever", "Because 1.3 is the golden ratio", "To keep numbers small", "Browsers cannot store smaller numbers"], 0, "If ef kept falling toward 1, intervals would barely grow and a difficult card would crowd out the rest. The floor keeps every card moving forward, slowly."),
      type("After a lapse (grade under 3), how many days until the card returns? Type the number.", ["1"], "A lapse sets the interval to 1 and the success streak to 0.", ["Look at the g < 3 branch."]),
    ],
  },
  {
    id: "cl-8", title: "Dancing Links", blurb: "Solving Sudoku as exact cover, with Knuth's trick for undoing choices in constant time.",
    steps: [
      read("Sudoku is an exact-cover problem", "Rewrite Sudoku as a yes/no table. Each row is a **choice**: 'put digit d in cell (r, c)'. There are 9 × 9 × 9 = **729** rows. Each column is a **rule that must be met exactly once**: every cell has a digit (81), every row has each digit (81), every column has each digit (81), every box has each digit (81). That is 81 × 4 = **324** rules. A choice satisfies exactly 4 of them. A solved Sudoku is a set of 81 choices that satisfy every rule once with no overlap. That is **exact cover**, and **Algorithm X** solves it: pick the rule with the fewest candidate choices, try each, remove everything that conflicts, recurse, and put things back if it fails."),
      read("Dancing Links", "Removing and restoring rows needs to be fast, because the search does it millions of times. **Dancing Links** (DLX) stores the table as a grid of nodes in circular doubly-linked lists. Unlinking a node is `R[L[x]] = R[x]; L[R[x]] = L[x]`, which looks as if it destroys x, but x still remembers its neighbours, so putting it back is the exact reverse. That undo trick is what the name refers to. Below is the real `cover` and `uncover`:", { code: [code("cpp", COVER, "Remove a rule and its choices, then restore them in reverse order", "engines/sudoku.cpp")] }),
      quiz("How many choices (rows) are there in the Sudoku exact-cover table?", ["729", "81", "324", "9"], 0, "One choice per (row, column, digit): 9 × 9 × 9 = 729."),
      quiz("How many rules (columns) are there?", ["324", "729", "81", "243"], 0, "Four families of 81: cell filled, row-digit, column-digit, box-digit. 4 × 81 = 324."),
      quiz("Why does the solver pick the rule with the fewest candidate choices first?", ["It fails or decides fastest, so the search tree stays small", "It is the alphabetical first", "It guarantees a unique solution", "It uses less memory"], 0, "A rule with one candidate is forced, and one with zero means this branch is dead right now. Choosing the most constrained rule first prunes early.", undefined, true),
      quiz("The solver stops after finding 2 solutions. Why 2 and not all of them?", ["To tell 'exactly one' from 'more than one' without wasting time counting", "Because Sudoku always has 2", "Memory is limited to 2 solutions", "To make it faster than Python"], 0, "A good puzzle has exactly one solution. Finding a second is enough to reject it, so there is no need to count further. Arena's puzzle bank was verified this way."),
    ],
  },
  {
    id: "cl-9", title: "Local-first data and tests from Rust", blurb: "Keeping data safe in a browser, and checking the real app with your own Rust driver.",
    steps: [
      read("IndexedDB, honestly", "A browser database can be cleared: if the browser is told to free space, if the user clears site data, or on some devices after long disuse. So a local-first app must make backup **easy and routine**: Arena's Export writes everything to a single JSON file, and Import restores it. Treat the export like a save-game and keep one somewhere you control. The app also asks the browser for **persistent storage** (`navigator.storage.persist()`) where supported, which makes automatic clearing less likely. The browser may refuse, and it is never a guarantee."),
      quiz("What is the real safeguard for local-first data?", ["Regular exports you keep elsewhere", "Opening the app more often", "Using a bigger screen", "Private browsing"], 0, "Browsers may evict storage and users may clear it. A file you control is the only copy that survives both."),
      read("Driving the real app from Rust", "sandwalker is the small Playwright-style browser driver written for this project, in Rust. A test looks like this: the macro gives each test its own fresh browser context, and `expect_text` retries until the text appears or a timeout passes, so you never sprinkle `sleep` calls.\n\n```\n#[sandwalker::test]\nfn adds_to_cart(page: &sandwalker::Page) -> sandwalker::Result<()> {\n    page.goto(\"http://localhost:3000\")?;\n    page.click(\"text=Add to cart\")?;\n    page.locator(\"#cart-count\").expect_text(\"1\")?;\n    Ok(())\n}\n```\n\nWhen a test fails it writes a trace page with a screenshot, every step with timings, console output and network. Use it on Arena the same way: start the app, open a game, make a move, check the board. Testing the thing you built with a tool you built is how you learn both.", { code: [code("rust", RUSTTEST, "A sandwalker test (from the sandwalker README)")] }),
      quiz("Why does `expect_text` retry instead of checking once?", ["Pages update asynchronously, so the text may appear a moment after the action", "Rust is slow", "To hide failures", "The browser caches text"], 0, "After a click the page may need a few milliseconds to render. Retrying until a timeout makes tests reliable without fixed sleeps.", ["Think about when the DOM changes."], true),
      type("What do you write after `#[sandwalker::` to mark a function as a test? One word.", ["test"], "The attribute is #[sandwalker::test].", ["It is the same word cargo uses."]),
    ],
  },
  {
    id: "cl-10", title: "Capstone", blurb: "Eight questions that need the whole Path. Check mode: no hints.",
    steps: [
      quiz("A teammate proposes putting Reversi's legal-move logic inside the React component. Give the strongest objection.", ["It cannot be unit-tested or reused in a worker or another platform", "React forbids loops", "It would use more bits", "It makes the board bigger"], 0, "Rules in components are tied to the screen. Pure functions are testable alone and portable.", undefined, true),
      quiz("Your new C++ engine passes perft to depth 6 but loses to the TypeScript twin in play. What is the most likely class of bug?", ["The evaluation or search (perft only checks move generation)", "Move generation", "The service worker", "The build flags"], 0, "Perft tests only legal-move generation. Weak play with right move counts points at evaluation, move ordering or search logic.", undefined, true),
      quiz("Which statement about alpha-beta is true?", ["It gives the same root value as minimax", "It may miss the best move if ordered badly", "It only works at depth 2", "It needs the opponent to play randomly"], 0, "Alpha-beta is exact. Poor ordering only makes it slower, not wrong.", undefined, true),
      quiz("A Sudoku puzzle has two solutions according to the DLX solver with limit 2. What should the bank do?", ["Reject it", "Ship it as hard", "Remove one clue", "Keep it and warn the player"], 0, "A proper puzzle must have exactly one solution, so ambiguous puzzles are rejected.", undefined, true),
      quiz("An SM-2 card with ef 2.0, interval 10 days and a streak of 5 is graded 4. What is the new interval?", ["20 days", "10 days", "25 days", "30 days"], 0, "Grade 4 is a success, so the streak becomes 6 and the interval becomes round(10 × 2.0) = 20. ef stays at 2.0 for a grade of 4.", ["The multiplier is ef before the update."], true),
      quiz("Which tool turns a `.cpp` file into something a browser can run?", ["clang targeting wasm32", "tsc", "npm", "pytest"], 0, "clang with --target=wasm32 produces a .wasm module; the browser instantiates it.", undefined, true),
      quiz("How would you check that the Python Sudoku bank is trustworthy?", ["Solve each puzzle with an independent solver and require exactly one matching solution", "Read ten of them by eye", "Check the file size", "Trust the generator"], 0, "Independent verification is the pattern throughout this Path: a second implementation that must agree. Arena's tests do exactly this with the C++ solver.", undefined, true),
      quiz("What is the most important reason Arena is local-first?", ["It works offline with no server, account or cost, if you keep backups", "It is faster than any server", "Browsers never clear data", "It is required by Android"], 0, "Local-first trades convenience across devices for independence and privacy, and backups cover the risk.", undefined, true),
    ],
  },
];

export const CODELAB_PATH: Path = {
  id: "codelab", name: "Code Lab", tagline: "How this app is built, taught from its own source: bitboards, alpha-beta, Dancing Links, WebAssembly, spaced repetition.",
  lessons: L,
};
