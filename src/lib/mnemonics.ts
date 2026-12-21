/**
 * Arena's mnemonics: acronyms and sentences written for Arena, most of them Dune-flavoured, some borrowing other films.
 * Each has the items in order so the recall deck can quiz you on them.
 */
export interface Mnemonic { id: string; topic: string; unit?: string; hook: string; film: string; items: string[]; note?: string }
export const MNEMONICS: Mnemonic[] = [
  { id: "osi", topic: "OSI model, layer 1 to 7", unit: "cmt-107", film: "Dune", hook: "Paul Didn't Need The Sardaukar's Permission Anyway", items: ["Physical", "Data link", "Network", "Transport", "Session", "Presentation", "Application"] },
  { id: "tcpip", topic: "TCP/IP model, bottom to top", unit: "cmt-107", film: "Dune", hook: "Leto Inspects The Armies", items: ["Link", "Internet", "Transport", "Application"] },
  { id: "acid", topic: "Database transactions: ACID", unit: "cmt-109", film: "Dune", hook: "Arrakis Can't Ignore Dunes", items: ["Atomicity", "Consistency", "Isolation", "Durability"], note: "All of it or none of it; rules hold; transactions don't see each other half-done; committed means survives a crash." },
  { id: "solid", topic: "SOLID design principles", unit: "cmt-210", film: "Dune", hook: "Stilgar Obeys, Leto Inspires, Duncan follows", items: ["Single responsibility", "Open/closed", "Liskov substitution", "Interface segregation", "Dependency inversion"] },
  { id: "oop", topic: "Four pillars of OOP", unit: "cmt-210", film: "The Matrix", hook: "A PIE for Neo: Abstraction, Polymorphism, Inheritance, Encapsulation", items: ["Abstraction", "Polymorphism", "Inheritance", "Encapsulation"] },
  { id: "php", topic: "PHP basics", film: "Dune", hook: "D-U-N-E", items: ["Dollar sign starts every variable", "Uses a semicolon after each statement", "Needs <?php to open the code", "Echo prints to the page"] },
  { id: "cpu", topic: "Instruction cycle", unit: "cmt-205", film: "Dune", hook: "Fremen Dance Every Week", items: ["Fetch", "Decode", "Execute", "Write back"] },
  { id: "mem", topic: "Memory hierarchy, fastest to slowest", unit: "cmt-205", film: "Dune", hook: "Riders Catch Massive Sandworms Daily", items: ["Registers", "Cache", "Main memory (RAM)", "SSD", "Disk (HDD)"] },
  { id: "deadlock", topic: "Coffman conditions for deadlock", unit: "cmt-203", film: "Interstellar", hook: "Murph Holds No Clocks: all four must hold for a deadlock", items: ["Mutual exclusion", "Hold and wait", "No preemption", "Circular wait"] },
  { id: "sdlc", topic: "Software development life cycle (waterfall)", film: "The Lord of the Rings", hook: "Rangers Defend Isengard, Theoden Dispatches Messengers", items: ["Requirements", "Design", "Implementation (coding)", "Testing", "Deployment", "Maintenance"] },
  { id: "ml-workflow", topic: "ML project workflow", unit: "cmt-208", film: "Dune", hook: "Desert Dwellers Find Tremendous Endless Dunes", items: ["Define the problem", "Data collection", "Features", "Train", "Evaluate", "Deploy"] },
  { id: "bias-var", topic: "Bias and variance", unit: "cmt-208", film: "Inception", hook: "High bias sleeps too shallow (underfits); high variance dreams too deep (overfits)", items: ["High bias: underfitting", "High variance: overfitting"] },
  { id: "search", topic: "Uninformed search strategies", unit: "cmt-208", film: "Dune", hook: "Baron's Dogs Use Deep Iron", items: ["Breadth-first", "Depth-first", "Uniform-cost", "Depth-limited", "Iterative deepening"] },
  { id: "cloud", topic: "Cloud service models, most to least you manage", unit: "cmt-212", film: "Star Wars", hook: "I Prefer Starships: IaaS, PaaS, SaaS", items: ["IaaS", "PaaS", "SaaS"] },
  { id: "sql-order", topic: "SQL clause order as written", unit: "cmt-109", film: "Dune", hook: "Shai-hulud Feeds When Guild Has Orders", items: ["SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY"] },
  { id: "stats", topic: "Measures of centre", unit: "mat-262", film: "Dune", hook: "Mentats Measure Many: mean, median, mode", items: ["Mean: the average", "Median: the middle", "Mode: the most frequent"] },
  { id: "speech", topic: "Structure of a persuasive talk", film: "Gladiator", hook: "Are You Not Persuaded: Attention, Need, Satisfaction, Visualisation, Action", items: ["Attention", "Need", "Satisfaction", "Visualisation", "Action"], note: "Monroe's motivated sequence." },
  { id: "pid", topic: "PID controller terms", film: "Dune", hook: "Pilots In Deserts", items: ["Proportional: reacts to the error now", "Integral: removes leftover error over time", "Derivative: damps how fast the error changes"] },
  { id: "git", topic: "Everyday git cycle", film: "Dune", hook: "Spice Always Comes Pure", items: ["Status", "Add", "Commit", "Push"] },
  { id: "logic-gates", topic: "Universal gates", film: "Dune", hook: "Never Need Another: NAND and NOR can each build every other gate", items: ["NAND", "NOR"] },
];
export const mnemonicById = (id: string) => MNEMONICS.find((m) => m.id === id);
