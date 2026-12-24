import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GAMES } from "../src/lib/games";
import { GUIDES, guideHref, TRACK_BOOK_PAGES, trackBookHref } from "../src/lib/guides";
import { unitBySlug } from "../src/lib/school";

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

  it("every track book points at a real track and a real PDF", () => {
    for (const slug of Object.keys(TRACK_BOOK_PAGES)) {
      expect(unitBySlug(slug)?.term, slug).toBe("track");
      expect(existsSync(join(process.cwd(), "public", trackBookHref(slug)!)), slug).toBe(true);
    }
  });
});
