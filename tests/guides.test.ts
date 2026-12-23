import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GAMES } from "../src/lib/games";
import { GUIDES, guideHref } from "../src/lib/guides";

describe("field guides", () => {
  it("every game has a guide PDF in public/books", () => {
    for (const g of GAMES) {
      const href = guideHref(g.slug);
      expect(href, g.slug).not.toBeNull();
      expect(existsSync(join(process.cwd(), "public", href!)), href!).toBe(true);
    }
    expect(GUIDES.length).toBe(GAMES.length);
    expect(GUIDES.map((g) => g.number)).toEqual(GUIDES.map((_, i) => i + 1));
  });
});
