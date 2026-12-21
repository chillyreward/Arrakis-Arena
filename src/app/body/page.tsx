import BodyLog from "@/components/body/BodyLog";
export const metadata = { title: "Gym and food" };
export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-5xl text-bone">Gym and food</h1>
      <p className="mt-2 max-w-2xl text-dune">A body that can sit through a long exam and a long build. Check in when you train, keep Thursday (or any day you choose) for rest, and keep a plain log of what you eat. Stored on this device and included in backups.</p>
      <div className="mt-10"><BodyLog /></div>
    </div>
  );
}
