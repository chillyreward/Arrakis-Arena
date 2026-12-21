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
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <Link href="/" className="whitespace-nowrap font-display text-xl tracking-wide text-bone sm:text-2xl">Arrakis <span className="text-flame">Arena</span></Link>
          <div className="flex items-center gap-3 text-xs text-dune sm:gap-5 sm:text-sm">
            <Link href="/french" className="text-flame hover:text-bone">French</Link>
            <Link href="/#path" className="hover:text-flame">Games</Link>
            <Link href="/roadmap" className="hover:text-flame">Roadmap</Link>
            <Link href="/library" className="hover:text-flame">Library</Link>
            <PwaBits />
          </div>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-ridge px-5 py-10 text-center text-xs text-ash">Built by Lenny. Not affiliated with Dune; inspired by it. May your plans survive contact with the board.</footer>
    </body></html>
  );
}
