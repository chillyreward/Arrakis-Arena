/** 104 weekly themes: 52 for 2027, 52 for 2028. Each has a title and a question to carry through the week. */
const RAW = `
The Landing|What did you hope to do this year, in one sentence?
Water Discipline|Which habit costs you the least and gives you the most?
The Stillsuit|What keeps your focus from leaking away?
First Light on the Rim|What is the first thing you study each day?
Reading the Wind|What did you notice this week that you usually miss?
The Sietch|Where do you work best, and why?
Footfalls Without Rhythm|What breaks your pattern in a good way?
The Thumper|Which small action made the biggest noise?
Crysknife|What do you sharpen, and what do you keep sharp by using?
The Litany|Which fear did you walk through this week?
Sandwalk|Slow progress: where did you move step by step?
The Spice Must Flow|What is your fuel, and how do you refill it?
Shai-Hulud|What is the large thing you are circling?
The Voice|Which sentence in French did you say out loud?
Muad'Dib's Mouse|What is small, clever, and survives in a harsh place?
The Weirding Way|Which technique surprised you this week?
Gom Jabbar|What did you do even though it hurt to wait?
The Bene Gesserit Count|Which numbers do you track, and what do they miss?
Mentat Mornings|What did you work out in your head?
Dune Buggy|What did you learn quickly?
The Rim Wall|What stopped you, and what is the way over?
Fremkit|What do you carry with you that you could not do without?
The Great Convention|Which rule do you keep even when nobody checks?
Harkonnen Gambit|Which loss taught you the most?
House Atreides|Whom do you play for?
The Duke's Advice|What advice did you give yourself?
Caladan Memory|What from your past is helping you now?
Arrakis Dawn|What is beginning?
Hunter-Seeker|What is following you around that you should deal with?
The Shield Wall|What protects your time?
Salt Flats|Where did you feel empty, and what filled it?
Ornithopter|Which view from above helped you plan?
Chani's Question|What would you ask a friend about your progress?
Stilgar's Patience|Where did patience pay?
The Sandtrout|What small habit is slowly changing your environment?
Pardot Kynes|What did you observe closely?
The Water of Life|What was hard to swallow, and good for you?
Sardaukar Drill|What did you repeat until it was easy?
The Navigator|Which choice did you make by looking ahead?
Prescience|What do you think next month will ask of you?
The Fold|Where did you shorten the distance?
Giedi Prime|What is unpleasant but needed?
The Pilgrim|What are you travelling towards?
Open Desert|Where do you have room to explore?
Ripples in the Sand|What small change spread?
The Silent Hour|Where did you find quiet?
Sand and Stone|What is solid in your life?
Cistern Watch|What are you storing for later?
The Naib's Council|Whom could you ask for advice?
Wormsign|What warning did you notice early?
The Long Road|Which task is long, and where are you on it?
Midyear Spice|What is working? Say it plainly.
The Mirror Pool|What does your own record say about you?
Fedaykin Oath|What do you promise to keep next?
The Cave of Birds|What is your safe place for thinking?
Desert Rain|What came unexpected and welcome?
Dust Storm|What was chaos, and how did you get through?
Compass Rose|Which direction are you leaning?
Slow Fire|What is warming up gradually?
The Gift of Tongues|Which new words stuck?
Hajj|Which long journey are you making, day by day?
The Mouse Escapes|What did you avoid wasting?
Muad'Dib Learns|What do you understand better than you did?
The Reckoning Table|What did you score yourself, and was it fair?
Arrakeen|What do you want to build?
The Red Sand|What gave you energy?
Atreides Lessons|What lesson did you learn from someone else's mistake?
Mentat Test|What did you test, and what did it show?
The Beacon|What do you aim for when you are tired?
The Starlit Dune|What was beautiful about your week?
Return to the Rim|Where did you go back, and what changed?
Wells of Memory|What will you remember from today?
Pace of the Fremen|How fast is your right speed?
Sandriders|Which skill did you finally ride?
Spice Blow|What burst out of nowhere?
Hagal Quarry|What did you find that was valuable and rare?
The Quiet War|What small battle did you win?
Tabr Winter|What did you do in a cold, dull week?
The Last Lesson|What would you teach someone else now?
Seed of Change|What did you plant?
The Great Wall|What do you need to build around your goals?
The Water Burial|What did you let go of?
Tuono|What is the loud thing in your life, and is it worth the noise?
The Stone Burner|What did you destroy that you did not need?
Pathfinder|What is the next step you can see?
The Third Moon|What looks different from where you stand now?
Maker Hooks|What helps you hold on?
The Cup Bearer|Whom did you help?
Harvest Moon|What came ripe this season?
The Deep Desert|What did you do far from comfort?
Windtrap|What helps you capture small gains?
The Orange Sun|What kept you warm?
Imperial Court|What did you do for show, and what did you do for real?
The Face Dancer|Which role did you try on?
Return of the Kwisatz|What big idea came back?
The Thousand Dunes|What is the sum of your small steps?
Mirage|What looked easy and was not?
Oasis|What restored you?
The Long Silence|What needs no words?
Final Count|What is your count of days, lessons and games?
The Open Sky|Where do you want to go next?
Beyond the Dunes|What is the next two years?
Written in Sand|What are you proud of, and what stays?
The Last Spice|How do you want to remember this run?
`.trim().split("\n");

export interface Theme { week: number; title: string; question: string }
export const THEMES: Theme[] = RAW.map((l, i) => { const [title, question] = l.split("|"); return { week: i + 1, title: title.trim(), question: question.trim() }; });

/** Week 1 starts on Monday 4 January 2027. Weeks before that use the prelude. */
export const PROGRAM_START = "2027-01-04";
export const PRELUDE: Theme = { week: 0, title: "Before the Landing", question: "What are you getting ready for?" };
const MS = 86400000;
export function weekNumber(date: string): number {
  const diff = Math.floor((Date.parse(date + "T12:00:00Z") - Date.parse(PROGRAM_START + "T12:00:00Z")) / MS);
  return diff < 0 ? 0 : Math.floor(diff / 7) + 1;
}
export function themeFor(date: string): Theme {
  const w = weekNumber(date);
  if (w === 0) return PRELUDE;
  if (w <= THEMES.length) return THEMES[w - 1];
  const base = THEMES[(w - 1) % THEMES.length];
  return { week: w, title: `${base.title}, again`, question: base.question };
}
/** Monday of the week containing `date`. */
export function weekStart(date: string): string {
  const d = new Date(date + "T12:00:00Z");
  const dow = (d.getUTCDay() + 6) % 7;
  return new Date(d.getTime() - dow * MS).toISOString().slice(0, 10);
}
export function weekDays(date: string): string[] {
  const s = Date.parse(weekStart(date) + "T12:00:00Z");
  return Array.from({ length: 7 }, (_, i) => new Date(s + i * MS).toISOString().slice(0, 10));
}

const PROMPTS = [
  "What was the best thing you learned today?",
  "What was harder than you expected?",
  "Which mistake would you like to make only once?",
  "What did you do that you are glad about?",
  "If today were a chess move, which one would it be?",
  "What did you say or read in French?",
  "What would you tell yourself yesterday?",
  "What surprised you?",
  "What did you avoid, and why?",
  "Who or what helped you today?",
  "What would make tomorrow a good day?",
  "What was funny?",
  "What do you want to remember from today?",
  "What did you finish?",
];
export function dailyPrompt(date: string): string {
  const n = Math.floor(Date.parse(date + "T12:00:00Z") / MS);
  return PROMPTS[((n % PROMPTS.length) + PROMPTS.length) % PROMPTS.length];
}
