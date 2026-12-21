"use client";
import dynamic from "next/dynamic";
const L = (f: () => Promise<{ default: React.ComponentType }>) => dynamic(f, { ssr: false, loading: () => <div className="h-64 animate-pulse rounded-3xl bg-dusk" /> });
const PLAYERS: Record<string, React.ComponentType> = {
  chess: L(() => import("./Chess")), go: L(() => import("./Go")), reversi: L(() => import("./Reversi")),
  sudoku: L(() => import("./Sudoku")), minesweeper: L(() => import("./Minesweeper")), "2048": L(() => import("./Game2048")),
  hanoi: L(() => import("./Hanoi")), memory: L(() => import("./Memory")), solitaire: L(() => import("./Solitaire")),
  scrabble: L(() => import("./Scrabble")), boggle: L(() => import("./Boggle")), crossword: L(() => import("./Crossword")),
  mahjong: L(() => import("./Mahjong")), nonograms: L(() => import("./Nonograms")), jigsaw: L(() => import("./Jigsaw")),
  "brain-test": L(() => import("./BrainTest")),
};

export const HAS_BOARD = (slug: string) => slug in PLAYERS;
export default function Board({ slug }: { slug: string }) { const P = PLAYERS[slug]; return P ? <P /> : null; }
