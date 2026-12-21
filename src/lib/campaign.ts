import type { TierId } from "./levels/tiers";
/**
 * The two-year campaign: January 2027 to January 2029, the window before master's applications land.
 * Semester mapping assumes CUEA's Jan–Apr, May–Aug and Sep–Dec terms continue as in 2026.
 * TODO(Lenny): confirm each semester's dates when the timetable comes out and move units on the Scoreboard if they shift.
 */
export interface Quarter {
  id: string; label: string; start: string; end: string; tier: TierId; title: string;
  school: string; tracks: string[]; games: string; body: string; milestone: string; links: { href: string; label: string }[];
}
export const CAMPAIGN_START = "2027-01-04", CAMPAIGN_END = "2029-01-31";
export const QUARTERS: Quarter[] = [
  { id: "2027q1", label: "Jan–Mar 2027", start: "2027-01-04", end: "2027-03-31", tier: "pyon", title: "Foundations",
    school: "Year 2, Semester II. Aim for 70+ in every unit; enter marks on the Scoreboard as they come.", tracks: ["Python: finish the Code Lab path", "Maths for ML: vectors, matrices, derivatives", "Spanish A1 lessons 1–5", "Communication: one short talk a month"],
    games: "Every game at Pyon or Fremen. Learn the rules properly before chasing wins.", body: "Start the gym on Monday 4 January. Three sessions a week to begin, Thursday rest.", milestone: "A clean GitHub: every repo with a README, and one small ML notebook explained in plain English.",
    links: [{ href: "/path/codelab", label: "Code Lab" }, { href: "/path/ml", label: "ML path" }, { href: "/path/spanish", label: "Spanish" }] },
  { id: "2027q2", label: "Apr–Jun 2027", start: "2027-04-01", end: "2027-06-30", tier: "fremen", title: "Tools of the trade",
    school: "End of Year 2, start of Year 3. Revise with past papers, not slides.", tracks: ["Neural networks path: build backprop by hand", "Git, Linux and the command line every day", "C and C++: pointers and memory", "Business: financial literacy and project management"],
    games: "Fremen in everything; Fedaykin in chess, Sudoku and Reversi.", body: "Four sessions a week. Log meals for two weeks to see your real habits.", milestone: "A neural network from scratch in NumPy that trains on MNIST, written up as a blog post.",
    links: [{ href: "/path/nn", label: "Neural networks" }, { href: "/path/os", label: "Operating systems" }] },
  { id: "2027q3", label: "Jul–Sep 2027", start: "2027-07-01", end: "2027-09-30", tier: "fremen", title: "Systems and hardware in theory",
    school: "Year 3, Semester I: networks, databases, data structures, distributed systems.", tracks: ["Data structures and algorithms path to the end", "Hardware in theory: digital logic, CPU pipelines, memory hierarchy", "Systems: processes, scheduling, file systems", "Robotics path: kinematics and PID"],
    games: "Fedaykin in four games of your choice. Brain tests weekly to track your span and speed.", body: "Steady four a week; add one long walk.", milestone: "An internship or attachment application sent, with a project portfolio link.",
    links: [{ href: "/path/dsa", label: "Data structures" }, { href: "/path/robotics", label: "Robotics" }, { href: "/school", label: "Hardware and systems tracks" }] },
  { id: "2027q4", label: "Oct–Dec 2027", start: "2027-10-01", end: "2027-12-31", tier: "fedaykin", title: "Make things people see",
    school: "Year 3, Semester II: research methods, security, graphics, HCI.", tracks: ["Video editing: cut a 2-minute project demo", "Blender: model, light and render one scene", "Communication: storytelling and presentation skills", "Spanish A1 complete, start A2"],
    games: "Fedaykin across the board; Sardaukar in your best game.", body: "Keep four a week through exams; shorter sessions beat skipped ones.", milestone: "A research question chosen with a lecturer for the final-year project, aimed at ML or robotics.",
    links: [{ href: "/school", label: "Video and Blender tracks" }, { href: "/path/web", label: "Web" }] },
  { id: "2028q1", label: "Jan–Mar 2028", start: "2028-01-01", end: "2028-03-31", tier: "fedaykin", title: "The project begins",
    school: "Year 4, Semester I: project, data science, Spark, advanced AI, data mining.", tracks: ["Maths for ML: probability and statistics to exam depth", "Quantum path to the end", "Business: strategy, sales and negotiation", "Read one ML paper a week and summarise it"],
    games: "Sardaukar in three games.", body: "Four a week; track one strength number (for example squat) monthly.", milestone: "Project prototype working end to end, with a baseline and a metric.",
    links: [{ href: "/path/quantum", label: "Quantum" }, { href: "/school/scores", label: "Scoreboard" }] },
  { id: "2028q2", label: "Apr–Jun 2028", start: "2028-04-01", end: "2028-06-30", tier: "sardaukar", title: "Evidence",
    school: "Year 4, Semester II: project ends, information systems.", tracks: ["Write the project up as a short paper", "Communication: executive communication, ask three referees early", "Choose programmes: NUS, CMU, MIT, UTokyo, plus two safer options"],
    games: "Sardaukar holding; first Kwisatz Haderach attempts.", body: "Keep the habit through project crunch.", milestone: "Final-year project submitted; a public demo video and a write-up on the portfolio.",
    links: [{ href: "https://kidavi.me", label: "Portfolio" }] },
  { id: "2028q3", label: "Jul–Sep 2028", start: "2028-07-01", end: "2028-09-30", tier: "sardaukar", title: "Applications",
    school: "Degree results; request transcripts.", tracks: ["Statement of purpose: three drafts, each read by someone else", "Check every programme's current requirements and deadlines on its own site", "Scholarships: MEXT for Japan, university funding for the others"],
    games: "Kwisatz Haderach in at least two games.", body: "Sleep and training protect your writing.", milestone: "All recommendation letters requested, CV and statement final.",
    links: [{ href: "/school/scores", label: "Final average" }] },
  { id: "2028q4", label: "Oct 2028–Jan 2029", start: "2028-10-01", end: "2029-01-31", tier: "kwisatz", title: "Submit",
    school: "Graduated. Keep one research thread alive while you wait.", tracks: ["Submit applications before each deadline (many US deadlines fall in December)", "Prepare for interviews: explain your project in 2 minutes and in 20", "Keep shipping: one paper reproduction or open-source contribution"],
    games: "Kwisatz Haderach. You climbed the whole ladder.", body: "Two years of training behind you.", milestone: "Applications in. January 2029: the end of the campaign.",
    links: [{ href: "/diary", label: "Write it in the diary" }] },
];
/** Which quarter contains `day` (before the start: the first; after the end: the last). */
export function quarterFor(day: string): Quarter { return QUARTERS.find((q) => day >= q.start && day <= q.end) ?? (day < CAMPAIGN_START ? QUARTERS[0] : QUARTERS[QUARTERS.length - 1]); }
export function campaignProgress(day: string): number {
  const a = Date.parse(CAMPAIGN_START), b = Date.parse(CAMPAIGN_END), t = Date.parse(day);
  return Math.max(0, Math.min(1, (t - a) / (b - a)));
}
/** A week that leaves Thursday free. Times are suggestions; move blocks around the timetable. */
export const WEEK: { day: string; blocks: string[] }[] = [
  { day: "Monday", blocks: ["Gym", "Lectures", "School unit: past-paper question", "Path lesson (30 min)"] },
  { day: "Tuesday", blocks: ["Gym", "Lectures", "Track: maths for ML or systems", "Never Forget recall (10 min)"] },
  { day: "Wednesday", blocks: ["Lectures", "Client or project work", "Game at your tier (20 min)"] },
  { day: "Thursday", blocks: ["Free day. Rest, see people, play anything for fun."] },
  { day: "Friday", blocks: ["Gym", "Lectures", "Track: robotics, hardware or quantum", "Diary"] },
  { day: "Saturday", blocks: ["Gym", "Build: the quarter's milestone (2–3 hours)", "Language lesson"] },
  { day: "Sunday", blocks: ["Plan the week", "Video, Blender or business track", "Backup Arena"] },
];
