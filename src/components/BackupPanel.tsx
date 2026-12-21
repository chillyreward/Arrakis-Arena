"use client";
import { useEffect, useRef, useState } from "react";
import { backupFileName, daysSinceBackup, exportBackup, importBackup, markBackedUp, validateBackup } from "@/lib/store/backup";

const btn = "min-h-11 rounded-full px-5 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame";
export default function BackupPanel() {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [since, setSince] = useState<number | null | undefined>(undefined);
  const [pending, setPending] = useState<unknown>(null);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { daysSinceBackup().then(setSince); }, []);

  const download = async () => {
    const b = await exportBackup();
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(b, null, 1)], { type: "application/json" })); a.download = backupFileName(); a.click(); URL.revokeObjectURL(a.href);
    await markBackedUp(); setSince(0);
    setMsg({ ok: true, t: `Backup saved: ${Object.values(b.tables).reduce((n, t) => n + t.length, 0)} records.` });
  };
  const choose = async (f: File | undefined) => {
    if (!f) return;
    try { const j = JSON.parse(await f.text()); const v = validateBackup(j); if (!v.ok) { setMsg({ ok: false, t: v.error }); return; } setPending(j); setMsg({ ok: true, t: `Backup from ${v.backup.exportedAt.slice(0, 10)} is ready. Restoring replaces everything on this device.` }); }
    catch { setMsg({ ok: false, t: "That file could not be read." }); }
  };
  const restore = async () => { try { const r = await importBackup(pending); setPending(null); setMsg({ ok: true, t: `Restored: ${Object.entries(r.counts).map(([k, n]) => `${n} ${k}`).join(", ")}.` }); } catch (e) { setMsg({ ok: false, t: (e as Error).message }); } };

  return (
    <div className="mx-auto max-w-xl px-5 pb-20 pt-12">
      <h1 className="text-5xl text-bone">Backup</h1>
      <p className="mt-3 text-lg text-sand">Everything is saved on this device only. There are no accounts and no server. A backup file is how you move to a new phone or protect your two years of work.</p>
      <p className="mt-3 text-dune">{since === undefined ? "" : since === null ? "You have never made a backup." : since === 0 ? "Last backup: today." : `Last backup: ${since} ${since === 1 ? "day" : "days"} ago.`}{since != null && since > 14 ? " Time for a new one." : ""}</p>
      <div className="mt-8 space-y-6">
        <section><h2 className="text-2xl text-bone">Save a backup</h2><p className="mt-1 text-dune">Lessons, stars, drills, diary and French progress go into one file.</p><button onClick={download} className={`${btn} mt-3 bg-flame text-night hover:bg-sand`}>Download backup</button></section>
        <section><h2 className="text-2xl text-bone">Restore from a backup</h2><p className="mt-1 text-dune">This replaces what is on this device now.</p>
          <input ref={file} type="file" accept="application/json,.json" onChange={(e) => choose(e.target.files?.[0])} className="mt-3 block w-full text-sm text-sand file:mr-3 file:min-h-11 file:rounded-full file:border file:border-ridge file:bg-dusk file:px-4 file:text-sand" aria-label="Choose a backup file" />
          {pending != null && <button onClick={restore} className={`${btn} mt-3 border border-[#D9534F] text-bone hover:bg-[#D9534F]/20`}>Replace everything with this backup</button>}
        </section>
      </div>
      <p className="mt-6 min-h-6 text-sm" aria-live="polite">{msg && <span className={msg.ok ? "text-sand" : "text-[#ff8f8a]"}>{msg.t}</span>}</p>
    </div>
  );
}
