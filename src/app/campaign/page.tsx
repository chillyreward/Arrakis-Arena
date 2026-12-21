import Campaign from "@/components/campaign/Campaign";
export const metadata = { title: "The two-year campaign" };
export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-5xl text-bone">The two-year campaign</h1>
      <p className="mt-2 max-w-2xl text-dune">January 2027 to January 2029. School, the extra tracks, the games and the gym, climbing one tier at a time from Pyon to Kwisatz Haderach, ending with master&apos;s applications to NUS, Carnegie Mellon, MIT and the University of Tokyo.</p>
      <div className="mt-10"><Campaign /></div>
    </div>
  );
}
