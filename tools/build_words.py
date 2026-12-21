#!/usr/bin/env python3
"""Builds Arena's word lists from SCOWL (via the wordlist-english npm package; see public/words/LICENSE-SCOWL.txt).

  public/words/full.txt    every lowercase a-z word of 2 to 15 letters at SCOWL size 50 and below (US + UK + common)
  public/words/common.txt  size 35 and below: the everyday words, used to pick fair Boggle boards and crossword fill

Letter plurals that SCOWL lists as words ("cs", "ms", "ts") are dropped. Run: python3 tools/build_words.py
"""
import json, os, re, shutil
SRC = os.path.join(os.path.dirname(__file__), "..", "node_modules", "wordlist-english")
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "words")
DROP = {"cs", "gs", "ks", "ls", "ms", "rs", "ts", "es", "ds", "bs", "ps", "vs", "zs", "ns", "fs", "hs", "js", "qs", "ws", "xs", "ys"}

def load(levels):
    s = set()
    for kind in ("english", "american", "british"):
        for lv in levels:
            for w in json.load(open(os.path.join(SRC, f"{kind}-words-{lv}.json"))):
                if re.fullmatch(r"[a-z]{2,15}", w) and w not in DROP:
                    s.add(w)
    return s

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    full, common = load([10, 20, 35, 40, 50]), load([10, 20, 35])
    open(os.path.join(OUT, "full.txt"), "w").write("\n".join(sorted(full)) + "\n")
    open(os.path.join(OUT, "common.txt"), "w").write("\n".join(sorted(common)) + "\n")
    shutil.copy(os.path.join(SRC, "Copyright"), os.path.join(OUT, "LICENSE-SCOWL.txt"))
    print(len(full), "full,", len(common), "common")
