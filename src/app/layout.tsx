import type { Metadata, Viewport } from "next";
import PwaBits from "@/components/PwaBits";
import Link from "next/link";
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Arrakis Arena", template: "%s · Arrakis Arena" },
  description: "Learn French from A1 to B1 and a dozen board and logic games, the way Paul Atreides would. Rules, thinking and play, in one place. Installable, works offline.",
  applicationName: "Arrakis Arena",
  appleWebApp: { capable: true, title: "Arrakis", statusBarStyle: "black-translucent" },
  openGraph: { title: "Arrakis Arena", description: "Learn French and a dozen games the way Paul learned the desert.", type: "website" },
};
export const viewport: Viewport = { themeColor: "#140a05", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <header className="sticky top-0 z-20 border-b border-ridge/70 bg-night/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-5 px-5 py-2">
          <Link href="/" className="whitespace-nowrap font-display text-lg tracking-wide text-bone sm:text-2xl">Arrakis <span className="text-flame">Arena</span></Link>
          <div className="flex items-center gap-3 overflow-x-auto text-sm text-dune sm:gap-4">
            <Link href="/#today" className="whitespace-nowrap py-2 text-flame hover:text-bone">Today</Link>
            <Link href="/school" className="whitespace-nowrap py-2 hover:text-flame">School</Link>
            <Link href="/path" className="whitespace-nowrap py-2 hover:text-flame">Paths</Link>
            <Link href="/#games" className="whitespace-nowrap py-2 hover:text-flame">Games</Link>
            <Link href="/diary" className="hidden whitespace-nowrap py-2 hover:text-flame sm:inline">Diary</Link>
            <Link href="/campaign" className="hidden whitespace-nowrap py-2 hover:text-flame sm:inline">Plan</Link>
            <PwaBits />
          </div>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-ridge px-5 py-10 text-center text-sm text-ash"><nav aria-label="More" className="mb-3 flex flex-wrap justify-center gap-5"><Link href="/roadmap" className="hover:text-flame">Roadmap</Link><Link href="/path/chess" className="hover:text-flame">Chess</Link><Link href="/path/french" className="hover:text-flame">French</Link><Link href="/diary" className="hover:text-flame">Diary</Link><Link href="/drills" className="hover:text-flame">Never forget</Link><Link href="/campaign" className="hover:text-flame">Campaign</Link><Link href="/levels" className="hover:text-flame">Levels</Link><Link href="/school/scores" className="hover:text-flame">Scoreboard</Link><Link href="/body" className="hover:text-flame">Gym and food</Link><Link href="/mnemonics" className="hover:text-flame">Mnemonics</Link><Link href="/install" className="hover:text-flame">Install</Link><Link href="/path/spanish" className="hover:text-flame">Spanish</Link><Link href="/library" className="hover:text-flame">Library</Link><Link href="/french" className="hover:text-flame">French drills</Link><Link href="/backup" className="hover:text-flame">Backup</Link></nav>Built by Lenny. Not affiliated with Dune; inspired by it.</footer>
    </body></html>
  );
}
