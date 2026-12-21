import { db, SCHEMA_VERSION, type ArenaDB } from "./db";
import { dayStr } from "../srs/scheduler";

/** Keys outside IndexedDB that also belong in a backup (the French drill still uses localStorage). */
export const LOCAL_KEYS = ["arrakis-arena:french:v1", "arrakis-arena:school:v1", "arrakis-arena:body:v1", "arena-brain-best", "arena-grade-basis"];
const TABLES = ["progress", "cards", "diary", "activity", "kv"] as const;
type TableName = (typeof TABLES)[number];

export interface Backup {
  app: "arrakis-arena";
  version: number;
  exportedAt: string;
  tables: Record<TableName, unknown[]>;
  local: Record<string, string>;
}

export async function exportBackup(d: ArenaDB = db(), storage: Storage | null = typeof localStorage === "undefined" ? null : localStorage): Promise<Backup> {
  const tables = {} as Backup["tables"];
  for (const t of TABLES) tables[t] = await d.table(t).toArray();
  const local: Record<string, string> = {};
  if (storage) for (const k of LOCAL_KEYS) { const v = storage.getItem(k); if (v != null) local[k] = v; }
  return { app: "arrakis-arena", version: SCHEMA_VERSION, exportedAt: new Date().toISOString(), tables, local };
}

/** Older backup files are upgraded here, one step at a time, before import. */
export function migrateBackup(b: Backup): Backup {
  let cur = b;
  // if (cur.version === 1) { cur = { ...cur, version: 2, ... } }  <- future steps go here
  return cur;
}

export function validateBackup(x: unknown): { ok: true; backup: Backup } | { ok: false; error: string } {
  if (!x || typeof x !== "object") return { ok: false, error: "That is not a backup file." };
  const b = x as Partial<Backup>;
  if (b.app !== "arrakis-arena") return { ok: false, error: "This file is not an Arrakis Arena backup." };
  if (typeof b.version !== "number" || b.version < 1) return { ok: false, error: "The backup has no version number." };
  if (b.version > SCHEMA_VERSION) return { ok: false, error: "This backup is from a newer version of the app. Update the app first." };
  if (!b.tables || typeof b.tables !== "object") return { ok: false, error: "The backup has no data." };
  for (const t of TABLES) if (!Array.isArray((b.tables as Record<string, unknown>)[t])) return { ok: false, error: `The backup is missing "${t}".` };
  return { ok: true, backup: migrateBackup({ ...(b as Backup), local: (b as Backup).local ?? {} }) };
}

/** Replaces everything with the backup. Runs in one transaction so a bad file cannot leave half a restore. */
export async function importBackup(x: unknown, d: ArenaDB = db(), storage: Storage | null = typeof localStorage === "undefined" ? null : localStorage) {
  const v = validateBackup(x);
  if (!v.ok) throw new Error(v.error);
  const b = v.backup;
  await d.transaction("rw", TABLES.map((t) => d.table(t)), async () => {
    for (const t of TABLES) { await d.table(t).clear(); await d.table(t).bulkPut(b.tables[t]); }
  });
  if (storage) for (const k of LOCAL_KEYS) { if (b.local[k] != null) storage.setItem(k, b.local[k]); }
  await d.kv.put({ key: "lastImport", value: dayStr() });
  return { counts: Object.fromEntries(TABLES.map((t) => [t, b.tables[t].length])) };
}

export const backupFileName = () => `arrakis-arena-backup-${dayStr()}.json`;
export async function markBackedUp(d: ArenaDB = db()) { await d.kv.put({ key: "lastBackup", value: dayStr() }); }
export async function daysSinceBackup(d: ArenaDB = db()): Promise<number | null> {
  const r = await d.kv.get("lastBackup");
  if (!r) return null;
  return Math.round((Date.parse(dayStr()) - Date.parse(String(r.value))) / 86400000);
}
