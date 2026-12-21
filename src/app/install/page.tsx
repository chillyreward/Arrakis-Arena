import QRCode from "qrcode";
import { GetApp } from "@/components/PwaBits";
export const metadata = { title: "Install on your phone" };
const URL_ = "https://arrakis-arena.vercel.app";
const APK = "https://github.com/chillyreward/Arrakis-Arena/releases/latest/download/arrakis-arena.apk";

export default async function Page() {
  const svg = await QRCode.toString(APK, { type: "svg", margin: 1, color: { dark: "#1a0f06", light: "#f5efe4" }, errorCorrectionLevel: "M" });
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-5xl text-bone">Install on your phone</h1>
      <p className="mt-2 text-dune">Arena is a real Android app (an APK). It opens full screen from your home screen and works offline for everything you have opened once. New features arrive by themselves: the app loads the latest Arena every time you open it online.</p>
      <div className="mt-8"><GetApp /></div>
      <p className="mt-3 text-sm text-dune">Android app: the real app, installed from the APK. Web app: the same Arena added to your home screen from the browser. Both get every update automatically; pick one per device, because each keeps its own data (Backup moves it).</p>
      <h2 className="mt-12 text-2xl text-bone">Installing the Android app</h2>
      <div className="mt-4 grid items-start gap-8 sm:grid-cols-[220px_1fr]">
        <div className="rounded-2xl bg-[#f5efe4] p-3">
          <div className="w-full [&>svg]:h-auto [&>svg]:w-full" role="img" aria-label="QR code to download the Android app" dangerouslySetInnerHTML={{ __html: svg }} />
          <p className="mt-2 text-center font-mono text-xs text-night">arrakis-arena.apk</p>
        </div>
        <ol className="space-y-5">
          <li><h2 className="text-xl text-bone">1. Download the APK</h2><p className="text-sand">On the phone tap <b>Android app</b> above, or scan this code from a laptop. If Chrome asks whether to keep the file, tap <b>Download anyway</b>.</p></li>
          <li><h2 className="text-xl text-bone">2. Allow the install</h2><p className="text-sand">Open the downloaded file. Android asks to allow installs from Chrome (or My Files) the first time: tap <b>Settings</b>, switch on <b>Allow from this source</b>, go back, then <b>Install</b>. Play Protect may warn that the app is unknown to Google; choose <b>Install anyway</b>. It is unknown only because it is not in the Play Store.</p></li>
          <li><h2 className="text-xl text-bone">3. Open it once online</h2><p className="text-sand">Visit the School, a few games and your Paths while you have data. After that they open offline.</p></li>
          <li><h2 className="text-xl text-bone">4. Back up</h2><p className="text-sand">The app keeps its own storage, separate from Chrome. Save a backup from <a href="/backup" className="text-flame underline">Backup</a> now and then; load it on the laptop or a new phone to move everything across.</p></li>
        </ol>
      </div>
      <div className="mt-12 rounded-2xl border border-ridge p-5 text-sm text-sand">
        <h2 className="text-lg text-bone">Updates</h2>
        <p className="mt-1">Every change to Arena reaches the app the next time you open it online; you do not reinstall. A new APK is needed only for changes to the app shell itself (icon, name, back button). When that happens, download it again from the same link and install it over the old one: your data stays.</p>
        <p className="mt-2">On a laptop, use the site in Chrome: <a href={URL_} className="text-flame underline">arrakis-arena.vercel.app</a>, where Chrome can also install it as a desktop app.</p>
      </div>
    </div>
  );
}
