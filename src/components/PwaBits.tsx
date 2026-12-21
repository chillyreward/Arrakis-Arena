"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

interface CapApp { addListener: (e: "backButton", cb: (d: { canGoBack: boolean }) => void) => Promise<{ remove: () => void }> | { remove: () => void }; exitApp: () => void }
interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
declare global { interface Window { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { App?: CapApp } }; __arenaInstall?: InstallEvent | null } }
/** True inside the Android app (Capacitor injects window.Capacitor). */
export const isNativeApp = () => typeof window !== "undefined" && !!window.Capacitor?.isNativePlatform?.();
/** The Android app, always the newest build. */
export const APK_URL = "https://github.com/chillyreward/Arrakis-Arena/releases/latest/download/arrakis-arena.apk";

/** Registers the service worker, keeps the browser's install offer for the "web app" button, and wires Android's back button. */
export default function PwaBits() {
  const [native, setNative] = useState(true);
  useEffect(() => {
    setNative(isNativeApp());
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    // Ask the browser not to evict our IndexedDB when disk space runs low. It may say no; backups remain the real safeguard.
    if (typeof navigator !== "undefined" && navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    const on = (e: Event) => { e.preventDefault(); window.__arenaInstall = e as InstallEvent; window.dispatchEvent(new Event("arena-install-ready")); };
    window.addEventListener("beforeinstallprompt", on);
    // Android app: the hardware back button goes back a page, and closes the app from the first page.
    const app = window.Capacitor?.Plugins?.App;
    let sub: { remove: () => void } | undefined;
    if (app) Promise.resolve(app.addListener("backButton", ({ canGoBack }) => { if (canGoBack || window.history.length > 1) window.history.back(); else app.exitApp(); })).then((h) => { sub = h; }).catch(() => {});
    return () => { window.removeEventListener("beforeinstallprompt", on); sub?.remove(); };
  }, []);
  if (native) return null;
  return <Link href="/install" className="hidden whitespace-nowrap rounded-full sm:inline-block border border-flame px-3 py-1 text-xs text-flame hover:bg-flame hover:text-night sm:text-sm">Get the app</Link>;
}

/** The two ways to install: the Android app (APK) or the web app. Hidden inside the Android app. */
export function GetApp({ compact = false }: { compact?: boolean }) {
  const [native, setNative] = useState(true);
  const [ev, setEv] = useState<InstallEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    setNative(isNativeApp());
    setStandalone(window.matchMedia?.("(display-mode: standalone)").matches ?? false);
    setEv(window.__arenaInstall ?? null);
    const ready = () => setEv(window.__arenaInstall ?? null);
    window.addEventListener("arena-install-ready", ready);
    return () => window.removeEventListener("arena-install-ready", ready);
  }, []);
  if (native) return null;
  const web = async () => {
    if (ev) { await ev.prompt(); const c = await ev.userChoice; window.__arenaInstall = null; setEv(null); setMsg(c.outcome === "accepted" ? "Installed. Find Arrakis Arena on your home screen." : ""); return; }
    setMsg(standalone ? "You are already using the web app." : "In Chrome, tap ⋮ then Install app (or Add to Home screen). On an iPhone, Safari's Share button → Add to Home Screen.");
  };
  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      <div className={`grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2"}`}>
        <a href={APK_URL} className="group flex min-h-16 items-center gap-4 rounded-2xl bg-flame px-5 py-3 text-night transition hover:brightness-110">
          <span aria-hidden="true" className="text-3xl">⬇</span>
          <span><span className="block font-display text-xl leading-tight">Android app</span><span className="block text-xs opacity-80">Download the APK (about 5 MB)</span></span>
        </a>
        <button onClick={web} className="flex min-h-16 items-center gap-4 rounded-2xl border border-flame px-5 py-3 text-left text-bone transition hover:bg-flame/10">
          <span aria-hidden="true" className="text-3xl text-flame">◎</span>
          <span><span className="block font-display text-xl leading-tight">Web app</span><span className="block text-xs text-dune">Add to home screen, any phone or laptop</span></span>
        </button>
      </div>
      {msg && <p aria-live="polite" className="text-sm text-sand">{msg}</p>}
    </div>
  );
}
