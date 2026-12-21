/** One framework for every Path: a lesson is a list of steps. Chess, French and later games all use it. */
export type Accept =
  | { type: "to"; squares: string[]; from?: string }
  | { type: "san"; moves: string[] }
  | { type: "mate" }
  | { type: "check" }
  | { type: "capture"; square?: string }
  | { type: "castle" }
  | { type: "enpassant" }
  | { type: "promote" }
  | { type: "any" }
  | { type: "tryIllegal"; from: string; to: string };

interface Base {
  /** Up to three hints. Level 3 always shows the answer on the board or the answer text. */
  hints?: string[];
  /** Test steps: no hints, and a wrong answer is recorded in the mistakes deck. */
  check?: boolean;
}
/** A code excerpt shown in a read step. `file` names where it lives in this repo when it is a real excerpt. */
export interface CodeBlock { lang: string; src: string; file?: string; caption?: string }
export interface CardFace { front: string; back: string; say?: string; note?: string }

export type Step = Base & (
  | { kind: "read"; title: string; body: string; cards?: CardFace[]; board?: { fen: string; highlight?: string[]; flip?: boolean }; code?: CodeBlock[]; lab?: string }
  | { kind: "quiz"; q: string; options: string[]; answer: number; why: string; say?: string }
  | { kind: "type"; q: string; answers: string[]; why: string; say?: string }
  | { kind: "order"; q: string; tokens: string[]; answer: string[]; why: string; say?: string }
  | { kind: "square"; q: string; fen: string; target: string; why?: string }
  | { kind: "move"; q: string; fen: string; accept: Accept; why: string; miss?: string; flip?: boolean }
);

export interface Lesson { id: string; title: string; blurb: string; steps: Step[] }
export interface Path { id: string; name: string; tagline: string; lessons: Lesson[] }
