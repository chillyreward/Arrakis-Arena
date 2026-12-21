import type { TierId } from "../levels/tiers";
export type Term = "y1s1" | "y1s2" | "y2s1" | "y2s2" | "y3s1" | "y3s2" | "y4s1" | "y4s2" | "ai" | "track";
export const TERMS: { id: Term; title: string; blurb: string }[] = [
  { id: "y1s1", title: "Year 1, Semester I", blurb: "Done. Discrete maths, physics, computing, entrepreneurship, accounting, the first web unit." },
  { id: "y1s2", title: "Year 1, Semester II", blurb: "Done. Linear algebra, hardware, programming methodology, networks, databases." },
  { id: "y2s1", title: "Year 2, Semester I", blurb: "Differential calculus, systems administration, architecture, AI, OOP I, cloud." },
  { id: "y2s2", title: "Year 2, Semester II", blurb: "Maths, circuits, operating systems, the web and Java." },
  { id: "y3s1", title: "Year 3, Semester I", blurb: "Networks, databases, data structures, distributed systems, design, mobile." },
  { id: "y3s2", title: "Year 3, Semester II", blurb: "Research, .NET, security, software engineering, graphics, HCI, attachment." },
  { id: "y4s1", title: "Year 4, Semester I", blurb: "The project begins, data science, Spark, advanced AI, data mining." },
  { id: "y4s2", title: "Year 4, Semester II", blurb: "The project ends, information systems, social informatics." },
  { id: "ai", title: "AI specialisation (your major)", blurb: "Distributed ML, logic programming, neural networks, business intelligence." },
  { id: "track", title: "Extra tracks", blurb: "Outside the timetable: robotics, hardware, systems, quantum, maths for ML, languages, video, Blender, business and communication." },
];
export interface Book { title: string; author: string; note: string; free?: boolean }
export interface Watch { channel: string; what: string }
export interface Project { tier: TierId; title: string; brief: string }
export interface Unit {
  code: string;           // "CMT 442", or "Track" for extra tracks
  slug: string;           // url segment, lowercase
  title: string;
  credits?: number;
  term: Term;
  /** What the subject is, in two or three sentences. */
  what: string;
  /** Why it matters on the road to machine learning engineering and a research master's. */
  why: string;
  /** What to expect: the shape of the course, the hard parts, typical assessment. */
  expect: string[];
  /** Syllabus, as the topics a standard course covers. */
  topics: { title: string; points: string[] }[];
  books: Book[];
  watch: Watch[];
  /** Coursework you set yourself: the assignments a lecturer would set, so you are ready before they do. */
  coursework: string[];
  /** A weekly rhythm of practice sessions. */
  practice: string[];
  /** Things to build, on the Dune ladder from Pyon to Kwisatz Haderach. */
  projects: Project[];
  /** Arena Paths (lesson tracks) that teach this unit. */
  paths?: string[];
  /** The semester you actually took it, when that differs from the timetable (the Scoreboard can still move it). */
  takenIn?: Term;
}
