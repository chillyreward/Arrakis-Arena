import QRCode from "qrcode";
export const metadata = { title: "Install on your phone" };
const URL_ = "https://arrakis-arena.vercel.app";

export default async function Page() {
  const svg = await QRCode.toString(URL_, { type: "svg", margin: 1, color: { dark: "#1a0f06", light: "#f5efe4" }, errorCorrectionLevel: "M" });
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-5xl text-bone">Install on your phone</h1>
      <p className="mt-2 text-dune">Arena is an installable web app. Once installed it opens full screen from your home screen, like any other app, and works offline for everything you have opened once.</p>
      <div className="mt-8 grid items-start gap-8 sm:grid-cols-[220px_1fr]">
        <div className="rounded-2xl bg-[#f5efe4] p-3">
          <div className="w-full [&>svg]:h-auto [&>svg]:w-full" role="img" aria-label={`QR code for ${URL_}`} dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="mt-2 text-center font-mono text-xs text-night">arrakis-arena.vercel.app</p>
        </div>
        <ol className="space-y-5">
          <li><h2 className="text-xl text-bone">1. Open it on the phone</h2><p className="text-sand">Scan the code with the camera, or type the address into Chrome on your Samsung.</p></li>
          <li><h2 className="text-xl text-bone">2. Install</h2><p className="text-sand">In Chrome tap the ⋮ menu, then <b>Install app</b> (older versions say <b>Add to Home screen</b>). In Samsung Internet tap the menu, then <b>Add page to</b> → <b>Home screen</b>. On an iPhone, Safari&apos;s Share button → <b>Add to Home Screen</b>.</p></li>
          <li><h2 className="text-xl text-bone">3. Open it once online</h2><p className="text-sand">Visit the School, a few games and your Paths while you have data. After that they open offline.</p></li>
          <li><h2 className="text-xl text-bone">4. Back up</h2><p className="text-sand">Your progress, diary, marks, gym and food logs live on the device. Save a backup from <a href="/backup" className="text-flame underline">Backup</a> now and then, and load it on a new phone or the laptop to move everything across.</p></li>
        </ol>
      </div>
      <div className="mt-12 rounded-2xl border border-ridge p-5 text-sm text-sand">
        <h2 className="text-lg text-bone">What about an APK?</h2>
        <p className="mt-1">The installed web app is the real app: same icon, full screen, offline, and it updates itself on every deploy. A Play Store style APK would wrap this exact site (a Trusted Web Activity) and needs Android build tools and a signing key on your laptop. It is worth doing only if you want it in the Play Store.</p>
      </div>
    </div>
  );
}
