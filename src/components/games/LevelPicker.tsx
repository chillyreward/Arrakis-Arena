"use client";
import { useEffect, useState } from "react";
import { TIERS, type TierId } from "@/lib/levels/tiers";
import { GAME_LEVELS } from "@/lib/levels/game-levels";
import Link from "next/link";

/** Remembers the last tier per game on this device. */
export function useTier(game: string, initial: TierId = "fremen"): [TierId, (t: TierId) => void] {
  const key = `arena-tier-${game}`;
  const [t, setT] = useState<TierId>(initial);
  useEffect(() => { try { const v = localStorage.getItem(key) as TierId | null; if (v && TIERS.some((x) => x.id === v)) setT(v); } catch {} }, [key]);
  const set = (v: TierId) => { setT(v); try { localStorage.setItem(key, v); } catch {} };
  return [t, set];
}

export default function LevelPicker({ game, value, onChange }: { game: string; value: TierId; onChange: (t: TierId) => void }) {
  const cur = TIERS.find((t) => t.id === value)!;
  return (
    <div className="w-full max-w-xl">
      <div role="radiogroup" aria-label="Difficulty" className="flex flex-wrap justify-center gap-1.5">
        {TIERS.map((t) => (
          <button key={t.id} role="radio" aria-checked={value === t.id} onClick={() => onChange(t.id)}
            className={`min-h-11 rounded-full border px-3.5 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame ${value === t.id ? "border-flame bg-flame text-night" : "border-ridge bg-dusk text-sand hover:border-flame"}`}>
            {t.name}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-ash"><span className="text-dune">{cur.name} · {cur.plain}.</span> {GAME_LEVELS[game]?.[value] ?? cur.motto} <Link href="/levels" className="text-flame underline">How levels work</Link></p>
    </div>
  );
}
