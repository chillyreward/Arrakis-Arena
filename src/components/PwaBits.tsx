"use client";
import { useEffect, useState } from "react";

interface CapApp { addListener: (e: "backButton", cb: (d: { canGoBack: boolean }) => void) => Promise<{ remove: () => void }> | { remove: () => void }; exitApp: () => void }
declare global { interface Window { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { App?: CapApp } } } }
/** True inside the Android app (Capacitor injects window.Capacitor). */
export const isNativeApp = () => typeof window !== "undefined" && !!window.Capacitor?.isNativePlatform?.();

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

/** Registers the service worker and offers an Install button when the browser allows it. */
export default function PwaBits() {
  const [ev, setEv] = useState<InstallEvent | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
    // Ask the browser not to evict our IndexedDB when disk space runs low. It may say no; backups remain the real safeguard.
    if (typeof navigator !== "undefined" && navigator.storage?.persist) navigator.storage.persist().catch(() => {});
    const on = (e: Event) => { e.preventDefault(); setEv(e as InstallEvent); };
    const ok = () => setDone(true);
    window.addEventListener("beforeinstallprompt", on); window.addEventListener("appinstalled", ok);
    // Android app: the hardware back button goes back a page, and closes the app from the first page.
    const app = window.Capacitor?.Plugins?.App;
    let sub: { remove: () => void } | undefined;
    if (app) { setDone(true); Promise.resolve(app.addListener("backButton", ({ canGoBack }) => { if (canGoBack || window.history.length > 1) window.history.back(); else app.exitApp(); })).then((h) => { sub = h; }).catch(() => {}); }
    return () => { window.removeEventListener("beforeinstallprompt", on); window.removeEventListener("appinstalled", ok); sub?.remove(); };
  }, []);
  if (!ev || done) return null;
  return <button onClick={async () => { await ev.prompt(); await ev.userChoice; setEv(null); }} className="rounded-full border border-flame px-3 py-1 text-xs text-flame hover:bg-flame hover:text-night sm:text-sm">Install app</button>;
}
