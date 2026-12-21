"use client";
import { Chess, type Square } from "chess.js";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import Board, { type Mark } from "./Board";
import { explainIllegal } from "@/lib/chess/explain";
import { accepts, winningMoves } from "@/lib/teach/accept";
import type { Lesson, Path, Step } from "@/lib/teach/types";
import { quizOrder } from "@/lib/teach/shuffle";
import { addMistake, completeLesson, enqueueRecall, logActivity } from "@/lib/store/api";
import { voiceForLesson } from "@/lib/french/speech";
import { check as checkText } from "@/lib/french/verbs";
import { Lab } from "@/components/lab";

type Fb = { ok: boolean; msg: string } | null;
const btn = "min-h-11 rounded-full px-5 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame";
const primary = `${btn} bg-flame text-night hover:bg-sand`;
const ghost = `${btn} border border-ridge bg-dusk text-sand hover:border-flame`;

/** Light markdown: **bold** and *italic* only. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return <>{parts.map((p, i) => p.startsWith("**") ? <strong key={i} className="text-bone">{p.slice(2, -2)}</strong> : p.startsWith("*") && p.length > 2 ? <em key={i} className="text-bone">{p.slice(1, -1)}</em> : <span key={i}>{p}</span>)}</>;
}

export default function LessonPlayer({ path, lesson, nextId }: { path: Path; lesson: Lesson; nextId: string | null }) {
  const [idx, setIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [stars, setStars] = useState<number | null>(null);
  const step = lesson.steps[idx];
  const total = lesson.steps.length;
  const voice = useMemo(() => voiceForLesson(lesson.id), [lesson.id]);
  const saved = useRef(false);

  const record = (i: number) => { void addMistake(`step:${lesson.id}:${i}`, "steps", { lessonId: lesson.id, idx: i }); };
  const wrong = (i: number) => { setMistakes((m) => m + 1); record(i); };
  const next = () => { if (idx + 1 >= total) finish(); else setIdx(idx + 1); };
  const finish = async () => {
    if (saved.current) return; saved.current = true;
    const s = await completeLesson(lesson.id, mistakes);
    await logActivity("lesson", lesson.title);
    await enqueueRecall(lesson.id, lesson.steps);
    setStars(s);
  };
  useEffect(() => { window.scrollTo({ top: 0 }); }, [idx]);

  if (stars != null) return (
    <div className="mx-auto max-w-xl px-5 pt-16 text-center">
      <p className="text-6xl text-flame" aria-label={`${stars} of 3 stars`}>{"★".repeat(stars)}<span className="text-ridge">{"★".repeat(3 - stars)}</span></p>
      <h1 className="mt-4 text-4xl text-bone">Lesson complete</h1>
      <p className="mt-2 text-dune">{lesson.title}. {mistakes === 0 ? "No mistakes." : `${mistakes} ${mistakes === 1 ? "mistake" : "mistakes"}. They are in your drills and will come back.`}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {nextId && <Link className={primary} href={`/path/${path.id}/${nextId}`}>Next lesson</Link>}
        <Link className={ghost} href={`/path/${path.id}`}>Back to the Path</Link>
        <Link className={ghost} href="/drills">Drills</Link>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-8">
      <div className="flex items-center justify-between gap-3 text-sm text-dune">
        <Link href={`/path/${path.id}`} className="hover:text-flame">← {path.name}</Link>
        <span>{lesson.title}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ridge" role="progressbar" aria-valuenow={idx + 1} aria-valuemax={total} aria-label="Lesson progress"><div className="h-full bg-flame transition-all" style={{ width: `${((idx + 1) / total) * 100}%` }} /></div>
      <p className="mt-2 text-xs text-ash">Step {idx + 1} of {total}</p>
      <div className="mt-6" key={`${lesson.id}-${idx}`}>
        <StepView step={step} idx={idx} next={next} wrong={() => wrong(idx)} say={(t) => voice.say(t)} />
      </div>
    </div>
  );
}

function Feedback({ fb }: { fb: Fb }) {
  return <div aria-live="polite" className="min-h-[3.5rem]">{fb && <p className={`rounded-xl border px-4 py-3 text-sm ${fb.ok ? "border-[#5BB37A]/60 bg-[#5BB37A]/10 text-bone" : "border-[#D9534F]/60 bg-[#D9534F]/10 text-bone"}`}><span className="mr-2" aria-hidden="true">{fb.ok ? "✓" : "✗"}</span><span className="sr-only">{fb.ok ? "Correct. " : "Not quite. "}</span>{fb.msg}</p>}</div>;
}

function Hints({ step, level, setLevel, onSeeAnswer, disabled }: { step: Step; level: number; setLevel: (n: number) => void; onSeeAnswer: () => void; disabled?: boolean }) {
  if (step.check || disabled) return step.check ? <p className="text-xs text-ash">This one is a check: no hints.</p> : null;
  const hints = step.hints ?? [];
  return (
    <div className="space-y-2">
      {hints.slice(0, Math.min(level, 2)).map((h, i) => <p key={i} className="text-sm text-dune">Hint {i + 1}: {h}</p>)}
      {level >= 3 && <p className="text-sm text-dune">The answer is shown. This step will come back in your drills.</p>}
      {level < 3 && <button className={ghost} onClick={() => { const n = level + 1; setLevel(n); if (n === 3) onSeeAnswer(); }}>{level === 0 ? "Hint" : level === 1 ? "Another hint" : "Show me"}</button>}
    </div>
  );
}

export function StepView({ step, idx, next, wrong, say }: { step: Step; idx: number; next: () => void; wrong: () => void; say: (t: string) => void }) {
  const [fb, setFb] = useState<Fb>(null);
  const [done, setDone] = useState(false);
  const [level, setLevel] = useState(0);
  const lessonSeen = () => wrong();

  if (step.kind === "read") return <ReadStep step={step} next={next} say={say} />;

  const finishOk = (msg: string) => { setFb({ ok: true, msg }); setDone(true); };
  const fail = (msg: string) => { setFb({ ok: false, msg }); wrong(); };
  const showAnswer = () => { lessonSeen(); };

  return (
    <div className={step.kind === "move" || step.kind === "square" ? "grid gap-8 lg:grid-cols-[minmax(0,34rem)_1fr]" : "mx-auto max-w-xl"}>
      {step.kind === "move" || step.kind === "square" ? <ChessStep step={step} level={level} done={done} fb={fb} setFb={setFb} finishOk={finishOk} fail={fail}>
        <div className="space-y-4">
          <h2 className="text-3xl text-bone sm:text-4xl">{step.q}</h2>
          <Feedback fb={fb} />
          {done ? <button className={primary} onClick={next} autoFocus>Continue</button> : <Hints step={step} level={level} setLevel={setLevel} onSeeAnswer={showAnswer} />}
        </div>
      </ChessStep> : (
        <div className="space-y-4">
          <h2 className="text-3xl text-bone sm:text-4xl">{step.q}</h2>
          {"say" in step && step.say && <button className={ghost} onClick={() => say(step.say!)} aria-label="Hear it">🔊 Hear it</button>}
          {step.kind === "quiz" && <QuizBody step={step} done={done} ok={finishOk} bad={fail} />}
          {step.kind === "type" && <TypeBody step={step} done={done} ok={finishOk} bad={fail} />}
          {step.kind === "order" && <OrderBody step={step} done={done} ok={finishOk} bad={fail} />}
          <Feedback fb={fb} />
          {done ? <button className={primary} onClick={next} autoFocus>Continue</button> : <Hints step={step} level={level} setLevel={setLevel} onSeeAnswer={showAnswer} />}
        </div>
      )}
    </div>
  );
}

function ReadStep({ step, next, say }: { step: Extract<Step, { kind: "read" }>; next: () => void; say: (t: string) => void }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const marks: Record<string, Mark> = {};
  step.board?.highlight?.forEach((s) => (marks[s] = "focus"));
  const wide = !!step.lab || !!step.code;
  return (
    <div className={step.board ? "grid gap-8 lg:grid-cols-[minmax(0,34rem)_1fr]" : wide ? "mx-auto max-w-3xl" : "mx-auto max-w-xl"}>
      {step.board && <Board fen={step.board.fen} marks={marks} flip={step.board.flip} />}
      <div className="space-y-5">
        <h2 className="text-4xl text-bone">{step.title}</h2>
        {step.body.split("\n\n").map((para, i) => <p key={i} className="max-w-prose text-lg leading-relaxed text-sand"><Rich text={para} /></p>)}
        {step.code?.map((c, i) => (
          <figure key={i} className="overflow-hidden rounded-2xl border border-ridge bg-night">
            <figcaption className="flex items-center justify-between gap-3 border-b border-ridge px-4 py-2 text-xs text-ash"><span>{c.caption ?? c.lang}</span>{c.file && <span className="font-mono">{c.file}</span>}</figcaption>
            <pre tabIndex={0} aria-label={`${c.lang} code`} className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-sand"><code>{c.src}</code></pre>
          </figure>
        ))}
        {step.lab && <Lab id={step.lab} />}
        {step.board && <p className="text-sm text-dune">Tap any piece to see where it can move.</p>}
        {step.cards && (
          <ul className="grid gap-2 sm:grid-cols-2">
            {step.cards.map((c, i) => (
              <li key={i}><button onClick={() => { setOpen((o) => ({ ...o, [i]: !o[i] })); if (c.say) say(c.say); }} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-ridge bg-dusk px-4 py-3 text-left hover:border-flame" aria-expanded={!!open[i]}>
                <span className="font-display text-2xl text-bone">{c.front}</span>
                <span className="text-sm text-dune">{open[i] ? <>{c.back}{c.note ? <span className="block text-xs text-ash">{c.note}</span> : null}</> : "tap to reveal"}</span>
              </button></li>
            ))}
          </ul>
        )}
        <button className={primary} onClick={next}>Continue</button>
      </div>
    </div>
  );
}

function QuizBody({ step, done, ok, bad }: { step: Extract<Step, { kind: "quiz" }>; done: boolean; ok: (m: string) => void; bad: (m: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  // Lessons are written with the right answer in any slot; the order shown is a stable shuffle so the first option is not a giveaway.
  const order = useMemo(() => quizOrder(step.q, step.options.length), [step.q, step.options.length]);
  return (
    <ul className="grid gap-2">
      {order.map((i) => (
        <li key={i}><button disabled={done} onClick={() => { setPicked(i); i === step.answer ? ok(step.why) : bad("Not that one. Try again."); }}
          className={`min-h-12 w-full rounded-xl border px-4 py-3 text-left text-lg transition ${done && i === step.answer ? "border-[#5BB37A] bg-[#5BB37A]/10 text-bone" : picked === i && !done ? "border-[#D9534F] bg-[#D9534F]/10 text-bone" : "border-ridge bg-dusk text-sand hover:border-flame"}`}>{step.options[i]}</button></li>
      ))}
    </ul>
  );
}

function TypeBody({ step, done, ok, bad }: { step: Extract<Step, { kind: "type" }>; done: boolean; ok: (m: string) => void; bad: (m: string) => void }) {
  const [v, setV] = useState("");
  const clean = (s: string) => s.replace(/[’‘]/g, "'").replace(/[.,!?;:]/g, "").replace(/\s+/g, " ").trim();
  const submit = () => {
    const r = checkText(clean(v), step.answers.map(clean));
    if (r === "right") ok(step.why);
    else if (r === "accent") ok(`Almost: mind the accents. ${step.answers[0]}. ${step.why}`);
    else bad("Not quite. Check the spelling and try again.");
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!done) submit(); }} className="flex gap-2">
      <label className="sr-only" htmlFor="ans">Your answer</label>
      <input id="ans" value={v} onChange={(e) => setV(e.target.value)} disabled={done} autoFocus autoComplete="off" autoCapitalize="off" spellCheck={false} lang={"fr"} className="min-h-12 flex-1 rounded-xl border border-ridge bg-dusk px-4 text-lg text-bone focus:border-flame focus:outline-none" />
      <button className={primary} disabled={done || !v.trim()}>Check</button>
    </form>
  );
}

function OrderBody({ step, done, ok, bad }: { step: Extract<Step, { kind: "order" }>; done: boolean; ok: (m: string) => void; bad: (m: string) => void }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const words = chosen.map((i) => step.tokens[i]);
  const submit = () => (words.join(" ") === step.answer.join(" ") ? ok(step.why) : bad("Not the right order. Clear and try again."));
  return (
    <div className="space-y-3">
      <div className="flex min-h-14 flex-wrap gap-2 rounded-xl border border-dashed border-ridge p-2" aria-label="Your sentence">
        {words.map((w, k) => <button key={k} disabled={done} onClick={() => setChosen(chosen.filter((_, j) => j !== k))} className="min-h-11 rounded-lg bg-flame px-3 text-night">{w}</button>)}
      </div>
      <div className="flex flex-wrap gap-2">
        {step.tokens.map((t, i) => <button key={i} disabled={done || chosen.includes(i)} onClick={() => setChosen([...chosen, i])} className="min-h-11 rounded-lg border border-ridge bg-dusk px-3 text-lg text-sand hover:border-flame disabled:opacity-30">{t}</button>)}
      </div>
      <div className="flex gap-2"><button className={primary} disabled={done || words.length !== step.tokens.length} onClick={submit}>Check</button><button className={ghost} disabled={done || !chosen.length} onClick={() => setChosen([])}>Clear</button></div>
    </div>
  );
}

function ChessStep({ step, level, done, fb, setFb, finishOk, fail, children }: {
  step: Extract<Step, { kind: "move" | "square" }>; level: number; done: boolean; fb: Fb; setFb: (f: Fb) => void;
  finishOk: (m: string) => void; fail: (m: string) => void; children: React.ReactNode;
}) {
  const [fen, setFen] = useState(step.fen);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [targets, setTargets] = useState<Square[]>([]);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const flip = step.kind === "move" ? (step.flip ?? new Chess(step.fen).turn() === "b") : false;

  const goal = step.kind === "move" ? step.accept : null;
  const shown: Record<string, Mark> = { ...marks };
  if (level >= 3 && !done) {
    if (step.kind === "square") shown[step.target] = "hint";
    else if (goal && goal.type !== "tryIllegal") { const w = winningMoves(step.fen, goal)[0]; if (w) { shown[w.from] = "hint"; shown[w.to] = "hint"; } }
    else if (goal?.type === "tryIllegal") { shown[goal.from] = "hint"; shown[goal.to] = "hint"; }
  }

  const onTap = (sq: Square) => {
    if (step.kind !== "square" || done) return;
    if (sq === step.target) { setMarks({ [sq]: "ok" }); finishOk(step.why ?? `That is ${sq}.`); }
    else { setMarks({ [sq]: "bad" }); fail(`That is ${sq}. Look again at the letters along the bottom and the numbers up the side.`); }
  };

  const onAttempt = (from: Square, to: Square, promotion?: "q" | "r" | "b" | "n") => {
    if (step.kind !== "move" || done) return;
    setTargets([]);
    const why = explainIllegal(fen, from, to);
    if (goal?.type === "tryIllegal" && goal.from === from && goal.to === to) {
      if (why) { setMarks({ [from]: "ok", [to]: "bad" }); setTargets(why.legalTargets); finishOk(`${why.reason} ${step.why}`); return; }
    }
    if (why) {
      setMarks(from === to ? {} : { [to]: "bad" });
      setTargets(why.legalTargets);
      setFb({ ok: false, msg: why.reason + (why.legalTargets.length ? " The dots show where this piece can go." : " This piece has no legal moves right now.") });
      return;
    }
    const c = new Chess(fen);
    const m = c.move({ from, to, promotion });
    if (goal && goal.type !== "tryIllegal" && accepts(goal, m, c)) {
      setFen(c.fen()); setLast({ from, to }); setMarks({ [to]: "ok" });
      finishOk(step.why);
      return;
    }
    // legal but not what the lesson asked for
    let msg = step.miss ?? "That move is legal, but it is not what this exercise asks for. Try again.";
    if (c.isStalemate()) msg = "Careful: that leaves your opponent with no legal move and no check. That is stalemate, a draw.";
    setMarks({ [to]: "bad" }); fail(msg);
  };

  return (
    <>
      <div className="space-y-3">
        <Board fen={fen} flip={flip} onAttempt={onAttempt} onTap={onTap} marks={shown} showTargets={targets} disabled={done} last={last} />
        <p className="text-xs text-ash">Tap a piece, then tap where it goes.</p>
      </div>
      {children}
    </>
  );
}
