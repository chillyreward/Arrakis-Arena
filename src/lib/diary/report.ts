import type { ActivityRow, DiaryRow } from "../store/db";
import { themeFor, weekDays } from "./themes";

export interface WeekReport {
  start: string; end: string; theme: { title: string; question: string; week: number };
  daysActive: number; entries: number; byKind: Record<string, number>; labels: string[]; bests: string[]; hards: string[]; moodAvg: number | null;
}

export function buildReport(anyDateInWeek: string, activity: ActivityRow[], diary: DiaryRow[]): WeekReport {
  const days = weekDays(anyDateInWeek);
  const inWeek = activity.filter((a) => days.includes(a.date));
  const entries = diary.filter((d) => days.includes(d.date));
  const byKind: Record<string, number> = {};
  for (const a of inWeek) byKind[a.kind] = (byKind[a.kind] ?? 0) + 1;
  const active = new Set([...inWeek.map((a) => a.date), ...entries.map((e) => e.date)]);
  const moods = entries.map((e) => e.mood).filter((m) => m > 0);
  return {
    start: days[0], end: days[6], theme: themeFor(days[0]), daysActive: active.size, entries: entries.length, byKind,
    labels: [...new Set(inWeek.map((a) => a.label))], bests: entries.map((e) => e.best).filter(Boolean), hards: entries.map((e) => e.hard).filter(Boolean),
    moodAvg: moods.length ? Math.round((moods.reduce((a, b) => a + b, 0) / moods.length) * 10) / 10 : null,
  };
}

const KIND: Record<string, string> = { lesson: "lessons finished", drill: "drill cards reviewed", game: "games played", french: "French sessions" };
export function reportMarkdown(r: WeekReport): string {
  const lines = [`# Week ${r.theme.week || "0"}: ${r.theme.title}`, `${r.start} to ${r.end}`, "", `> ${r.theme.question}`, ""];
  lines.push(`Active on ${r.daysActive} of 7 days. Diary entries: ${r.entries}.${r.moodAvg ? ` Average mood: ${r.moodAvg} of 5.` : ""}`, "");
  const kinds = Object.entries(r.byKind);
  if (kinds.length) { lines.push("## What I did"); for (const [k, n] of kinds) lines.push(`- ${n} ${KIND[k] ?? k}`); if (r.labels.length) lines.push("", "Worked on: " + r.labels.join(", ") + "."); lines.push(""); }
  else lines.push("Nothing logged this week.", "");
  if (r.bests.length) { lines.push("## Best moments"); r.bests.forEach((b) => lines.push(`- ${b}`)); lines.push(""); }
  if (r.hards.length) { lines.push("## Hard parts"); r.hards.forEach((b) => lines.push(`- ${b}`)); lines.push(""); }
  return lines.join("\n");
}

export function diaryMarkdown(rows: DiaryRow[]): string {
  const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));
  const out = ["# Arrakis diary", ""];
  for (const e of sorted) {
    out.push(`## ${e.date}`);
    if (e.mood) out.push(`Mood: ${e.mood}/5`);
    if (e.best) out.push(`**Best:** ${e.best}`);
    if (e.hard) out.push(`**Hard:** ${e.hard}`);
    if (e.learned) out.push(`**Learned:** ${e.learned}`);
    if (e.answer) out.push(`*${e.prompt}* ${e.answer}`);
    out.push("");
  }
  return out.join("\n");
}
