import Dexie, { type Table } from "dexie";
import type { SrsState } from "../srs/scheduler";

/**
 * Local-first storage. Everything lives in the browser's IndexedDB; nothing is sent anywhere.
 * To change the shape: add a new `this.version(n+1).stores({...}).upgrade(...)` block below and
 * bump SCHEMA_VERSION. Never edit an existing version block.
 */
export const SCHEMA_VERSION = 1;

export interface ProgressRow { id: string; done: boolean; stars: number; mistakes: number; at: string }
export interface CardRow extends SrsState { id: string; deck: string; payload: unknown }
export interface DiaryRow { date: string; best: string; hard: string; learned: string; mood: number; prompt: string; answer: string; updatedAt: number }
export interface ActivityRow { id?: number; date: string; kind: string; label: string; at: number }
export interface KvRow { key: string; value: unknown }

export class ArenaDB extends Dexie {
  progress!: Table<ProgressRow, string>;
  cards!: Table<CardRow, string>;
  diary!: Table<DiaryRow, string>;
  activity!: Table<ActivityRow, number>;
  kv!: Table<KvRow, string>;
  constructor(name = "arrakis-arena") {
    super(name);
    this.version(1).stores({
      progress: "id",
      cards: "id, deck, due",
      diary: "date",
      activity: "++id, date, kind",
      kv: "key",
    });
  }
}

let _db: ArenaDB | null = null;
export const db = () => (_db ??= new ArenaDB());
/** For tests: swap in a database with another name. */
export const useDb = (d: ArenaDB) => { _db = d; };
