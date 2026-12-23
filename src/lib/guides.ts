import { GAMES } from "./games";

/**
 * Field guides: one teaching PDF per game, written for the Arena and served from /public/books.
 * They are original books (no copyrighted text) and safe to publish.
 */
export const GUIDE_PAGES: Record<string, number> = {
  chess: 21, go: 13, sudoku: 10, reversi: 8, minesweeper: 8, "2048": 7, hanoi: 7, memory: 7,
  solitaire: 6, scrabble: 8, mahjong: 6, nonograms: 7, crossword: 7, boggle: 7, jigsaw: 6, "brain-test": 9,
};

export function guideHref(slug: string): string | null {
  return slug in GUIDE_PAGES ? `/books/${slug}.pdf` : null;
}

/** Book numbers as printed on each cover. */
const ORDER = ["chess", "go", "sudoku", "reversi", "minesweeper", "2048", "hanoi", "memory", "solitaire", "scrabble", "mahjong", "nonograms", "crossword", "boggle", "jigsaw", "brain-test"];

export const GUIDES = GAMES.filter((g) => g.slug in GUIDE_PAGES)
  .map((g) => ({ slug: g.slug, name: g.name, house: g.house, number: ORDER.indexOf(g.slug) + 1, pages: GUIDE_PAGES[g.slug], href: `/books/${g.slug}.pdf` }))
  .sort((a, b) => a.number - b.number);
