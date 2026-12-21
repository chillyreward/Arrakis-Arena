import type { CodeBlock, Step } from "./types";
/** Small helpers so lesson files read like lesson notes. */
export const read = (title: string, body: string, extra: { code?: CodeBlock[]; lab?: string } = {}): Step => ({ kind: "read", title, body, ...extra });
export const quiz = (q: string, options: string[], answer: number, why: string, hints?: string[], check = false): Step => ({ kind: "quiz", q, options, answer, why, hints, check: check || undefined });
export const type = (q: string, answers: string[], why: string, hints?: string[], check = false): Step => ({ kind: "type", q, answers, why, hints, check: check || undefined });
export const order = (q: string, answer: string[], why: string, hints?: string[]): Step => ({ kind: "order", q, tokens: [...answer.slice(1), answer[0]], answer, why, hints });
export const code = (lang: string, src: string, caption?: string, file?: string): CodeBlock => ({ lang, src: src.replace(/^\n/, "").replace(/\s+$/, ""), caption, file });
