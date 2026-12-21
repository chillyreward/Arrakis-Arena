import Mnemonics from "@/components/mnemonics/Mnemonics";
export const metadata = { title: "Mnemonics" };
export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-5xl text-bone">Mnemonics</h1>
      <p className="mt-2 max-w-2xl text-dune">Hooks for the lists exams love: the OSI layers, ACID, SOLID, the memory hierarchy. Most borrow Dune, a few borrow other films. The first letters are the answer. Add them to <a href="/drills" className="text-flame underline">Never forget</a> and they come back until they stick.</p>
      <div className="mt-8"><Mnemonics /></div>
    </div>
  );
}
