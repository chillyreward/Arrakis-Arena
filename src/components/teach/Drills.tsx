"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { StepView } from "./LessonPlayer";
import { dueCards, gradeCard, logActivity } from "@/lib/store/api";
import { db, type CardRow } from "@/lib/store/db";
import { findLesson } from "@/lib/teach/paths";
import { mnemonicById } from "@/lib/mnemonics";
import type { Step } from "@/lib/teach/types";
import { voiceForLesson } from "@/lib/french/speech";

interface StepPayload { lessonId: string; idx: number }
interface PosPayload { fen: string; best: string[]; reason: string; played?: string }

function toStep(c: CardRow): Step | null {
  if (c.deck === "steps") {
    const p = c.payload as StepPayload; const f = findLesson(p.lessonId);
    const s = f?.lesson.steps[p.idx];
    if (!s || s.kind === "read") return null;
    return { ...s, check: true } as Step; // drills never give free hints
  }
  if (c.deck === "mnemonics") {
    const m = mnemonicById((c.payload as { id: string }).id);
    if (!m) return null;
    const short = m.items.map((x) => x.split(":")[0]);
    return { kind: "order", q: `${m.topic}. Hook: "${m.hook}". Put them in order.`, tokens: [...short.slice(1).reverse(), short[0]], answer: short, why: `${m.hook}: ${short.join(", ")}.`, check: true };
  }
  if (c.deck === "positions") {
    const p = c.payload as PosPayload;
    return { kind: "move", q: "You went wrong here in a game. Find a better move.", fen: p.fen, accept: { type: "san", moves: p.best }, why: p.reason || "That is the stronger move.", check: true };
  }
  return null;
}

export default function Drills() {
  const [queue, setQueue] = useState<CardRow[] | null>(null);
  const [i, setI] = useState(0);
  const [total, setTotal] = useState(0);
  const [slipped, setSlipped] = useState(false);
  const [upcoming, setUpcoming] = useState<string | null>(null);
  useEffect(() => {
    dueCards().then((q) => { setQueue(q); setTotal(q.length); });
    db().cards.orderBy("due").first().then((c) => setUpcoming(c?.due ?? null));
  }, []);

  if (!queue) return <div className="mx-auto max-w-xl px-5 pt-16 text-dune">Loading…</div>;
  const card = queue[i];
  const step = card ? toStep(card) : null;
  if (!card) return (
    <div className="mx-auto max-w-xl px-5 pt-16">
      <h1 className="text-5xl text-bone">Never forget</h1>
      <p className="mt-4 text-lg text-sand">{total ? `Done: ${total} ${total === 1 ? "card" : "cards"} reviewed.` : "Nothing is due. Every lesson you finish sends a few of its questions here, so does everything you get wrong, and every mnemonic you save. Each comes back just before you would forget it: tomorrow, then in 3 days, then about a week, and further apart each time you remember."}</p>
      {upcoming && !total && <p className="mt-2 text-sm text-dune">Next card is due {upcoming}.</p>}
      <div className="mt-8 flex gap-3"><Link href="/" className="min-h-11 rounded-full bg-flame px-5 py-2.5 text-sm font-medium text-night">Back to today</Link><Link href="/mnemonics" className="min-h-11 rounded-full border border-ridge px-5 py-2.5 text-sm text-sand hover:border-flame">Mnemonics</Link></div>
    </div>
  );
  const advance = async (grade: number) => { await gradeCard(card.id, grade); await logActivity("drill", card.deck === "positions" ? "chess positions" : "lesson steps"); setSlipped(false); setI(i + 1); };
  if (!step) { void advance(4); return null; }
  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-10">
      <div className="flex items-baseline justify-between"><h1 className="text-3xl text-bone">Never forget</h1><span className="text-sm text-dune">{i + 1} of {total}</span></div>
      <div className="mt-6" key={card.id + i}>
        <StepView step={step} idx={i} wrong={() => setSlipped(true)} say={(t) => voiceForLesson(card.deck === "steps" ? (card.payload as StepPayload).lessonId : "").say(t)} next={() => advance(slipped ? 2 : 4)} />
      </div>
    </div>
  );
}
