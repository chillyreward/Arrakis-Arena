/** Word lists (SCOWL, see public/words/LICENSE-SCOWL.txt) and a trie for word games. */
export interface Trie { end: boolean; kids: Map<string, Trie> }
export const newTrie = (): Trie => ({ end: false, kids: new Map() });
export function buildTrie(words: Iterable<string>): Trie {
  const root = newTrie();
  for (const w of words) {
    let n = root;
    for (const ch of w) { let k = n.kids.get(ch); if (!k) { k = newTrie(); n.kids.set(ch, k); } n = k; }
    n.end = true;
  }
  return root;
}
export function walk(t: Trie, prefix: string): Trie | null { let n: Trie | undefined = t; for (const ch of prefix) { n = n.kids.get(ch); if (!n) return null; } return n; }
export const parseList = (text: string) => text.split("\n").map((w) => w.trim()).filter(Boolean);

const cache = new Map<string, Promise<{ set: Set<string>; trie: Trie }>>();
/** Fetch a list once per page load; the service worker caches it for offline play. */
export function loadWords(kind: "full" | "common"): Promise<{ set: Set<string>; trie: Trie }> {
  if (!cache.has(kind)) cache.set(kind, fetch(`/words/${kind}.txt`).then((r) => { if (!r.ok) throw new Error("word list " + r.status); return r.text(); }).then((t) => { const ws = parseList(t); return { set: new Set(ws), trie: buildTrie(ws) }; }));
  return cache.get(kind)!;
}
