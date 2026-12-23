"use client";
import Dexie, { type Table } from "dexie";
import { useEffect, useRef, useState } from "react";

/**
 * Private study packs. PDFs the user picks are stored only in this browser (IndexedDB) and never
 * uploaded or committed: course packs can contain exam papers that must stay private.
 * Kept in their own database so the main Arena schema never changes for this.
 */
interface PackRow { id?: number; name: string; size: number; added: number; blob: Blob }
class PackDB extends Dexie {
  packs!: Table<PackRow, number>;
  constructor() { super("arena-packs"); this.version(1).stores({ packs: "++id, name, added" }); }
}
let instance: PackDB | null = null;
const packsDb = () => (instance ??= new PackDB());

const kb = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

export default function MyPacks() {
  const [rows, setRows] = useState<PackRow[] | null>(null);
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const load = async () => {
    try { setRows((await packsDb().packs.orderBy("name").toArray())); } catch { setRows([]); setMsg("This browser can't store files here (private mode?)."); }
  };
  useEffect(() => { load(); }, []);
  async function add(files: FileList | null) {
    if (!files?.length) return;
    let n = 0;
    for (const f of Array.from(files)) {
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) continue;
      const existing = await packsDb().packs.where("name").equals(f.name).first();
      if (existing?.id) await packsDb().packs.delete(existing.id);
      await packsDb().packs.add({ name: f.name, size: f.size, added: Date.now(), blob: f });
      n++;
    }
    setMsg(n ? `Added ${n} pack${n > 1 ? "s" : ""}. They stay on this device.` : "Only PDF files can be added.");
    if (input.current) input.current.value = "";
    load();
  }
  async function open(r: PackRow) {
    const url = URL.createObjectURL(r.blob);
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  async function remove(r: PackRow) {
    if (r.id && window.confirm(`Remove "${r.name}" from this device?`)) { await packsDb().packs.delete(r.id); load(); }
  }
  return (
    <section aria-labelledby="packs-h" className="rounded-3xl border border-ridge bg-dusk p-6">
      <h2 id="packs-h" className="text-3xl text-bone">My study packs</h2>
      <p className="mt-2 max-w-2xl text-sm text-dune">Add your course packs (PDF) to read them here. They are saved only in this browser on this device: nothing is uploaded, and they are not part of backups.</p>
      <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-flame px-5 text-sm font-medium text-night focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sand hover:bg-sand">
        Add PDFs
        <input ref={input} type="file" accept="application/pdf,.pdf" multiple className="sr-only" onChange={(e) => add(e.target.files)} />
      </label>
      <p role="status" className="mt-3 min-h-5 text-sm text-sand">{msg}</p>
      {rows === null ? <p className="text-sm text-ash">Loading…</p> : rows.length === 0 ? (
        <p className="text-sm text-ash">No packs yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-ridge border-y border-ridge">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="min-w-0 flex-1 truncate text-bone" title={r.name}>{r.name.replace(/\.pdf$/i, "")}<span className="ml-2 text-xs text-ash">{kb(r.size)}</span></span>
              <span className="flex gap-2">
                <button type="button" onClick={() => open(r)} className="min-h-11 rounded-full border border-ridge px-4 text-sm text-bone hover:border-flame">Open</button>
                <button type="button" onClick={() => remove(r)} className="min-h-11 rounded-full px-4 text-sm text-ash hover:text-flame" aria-label={`Remove ${r.name}`}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
