import type { Metadata } from "next";
import FrenchApp from "@/components/french/FrenchApp";

export const metadata: Metadata = { title: "Learn French", description: "French from A1 to B1: spaced-repetition vocabulary, conjugation drills, dictation, gender rounds and sentence building. Free, private, works offline." };

export default function FrenchPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 pb-8 pt-12">
      <p className="font-mono text-xs uppercase tracking-widest text-flame">House Bene Gesserit · the Voice</p>
      <h1 className="mt-3 text-5xl text-bone sm:text-7xl">Learn French</h1>
      <p className="mt-4 max-w-2xl text-xl text-dune">Paul took on the Fremen tongue in weeks because he trained every day and listened more than he spoke. Do the same here: ten minutes a day, A1 to B1.</p>
      <div className="mt-10"><FrenchApp /></div>
      <section className="mt-16 grid gap-8 text-dune md:grid-cols-2">
        <div><h2 className="text-3xl text-bone">How it works</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Words come back on a spaced schedule (SM-2): you see a word again just before you would forget it.</li>
            <li>Nouns are always shown with un or une, so gender is learned with the word.</li>
            <li>A2 unlocks at 400 XP and B1 at 1,500 XP. Every correct answer earns XP; a daily session keeps your streak.</li>
            <li>The Voice uses your device's French speech. If there is none, the text appears instead.</li>
          </ul></div>
        <div><h2 className="text-3xl text-bone">Your data</h2>
          <p className="mt-3">Progress is saved on this device only, with no account. Export it from the Progress screen to back it up or move to another phone.</p>
          <p className="mt-3 text-sm text-ash">Word lists and sentences were written by hand and are meant for learning, not as an exam source.</p></div>
      </section>
    </div>
  );
}
