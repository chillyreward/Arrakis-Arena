"use client";
import { useEffect, useState } from "react";

/** The diary's header: a dune horizon whose sun or moon sits where it is in Nairobi's sky right now, with sand drifting. */
export default function DiaryHero({ title, sub, moods }: { title: string; sub: string; moods: number[] }) {
  const [h, setH] = useState(12);
  useEffect(() => { const t = () => setH(Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", hour: "numeric", hour12: false }).format(new Date())) + new Date().getMinutes() / 60); t(); const i = setInterval(t, 60000); return () => clearInterval(i); }, []);
  const day = h >= 6.3 && h <= 18.7, p = day ? (h - 6.3) / 12.4 : ((h + 24 - 18.7) % 24) / 11.6;
  const x = 40 + p * 520, y = 150 - Math.sin(p * Math.PI) * 115;
  const sky = day ? (h < 8 || h > 17 ? ["#f3a65a", "#6a3a2a"] : ["#e9b97a", "#8a5a34"]) : ["#1a1638", "#3b2a4a"];
  const dune = (o: number, a: number, f: number, col: string, dur: number) => {
    const pts = Array.from({ length: 121 }, (_, i) => `${i * 10},${o - a * Math.sin(i * f) - a * 0.3 * Math.sin(i * f * 2.7)}`).join(" ");
    return <g style={{ animation: `drift ${dur}s linear infinite` }}><polygon points={`0,220 ${pts} 1200,220`} fill={col} /></g>;
  };
  return (
    <div className="relative overflow-hidden rounded-3xl border border-ridge">
      <svg viewBox="0 0 600 220" className="block h-48 w-full sm:h-56" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[1]} /><stop offset="1" stopColor={sky[0]} /></linearGradient>
          <radialGradient id="dglow"><stop offset="0" stopColor={day ? "#fff0c8" : "#e8e6ff"} stopOpacity="0.8" /><stop offset="1" stopColor={day ? "#fff0c8" : "#e8e6ff"} stopOpacity="0" /></radialGradient></defs>
        <rect width="600" height="220" fill="url(#dsky)" />
        {!day && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 600} cy={(i * 53) % 110} r={i % 7 ? 0.8 : 1.4} fill="#fff8e6" opacity={0.4 + (i % 5) / 8} />)}
        <circle cx={x} cy={y} r="60" fill="url(#dglow)" style={{ transition: "cx 2s, cy 2s" }} />
        <circle cx={x} cy={y} r={day ? 18 : 12} fill={day ? "#fff3d1" : "#f1efe6"} />
        {!day && <circle cx={x + 5} cy={y - 3} r={11} fill={sky[1]} />}
        {dune(150, 10, 0.09, day ? "#b8743a" : "#3a2a48", 70)}
        {dune(175, 12, 0.06, day ? "#9a5a2a" : "#2a1e38", 50)}
        {dune(200, 8, 0.11, day ? "#6e3e1c" : "#1a1228", 34)}
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={560 - (i * 41) % 500} cy={150 + (i * 13) % 60} r="1.2" fill="#f5e2b8" style={{ animation: `grain ${3 + (i % 4)}s linear ${i * 0.4}s infinite` }} />)}
      </svg>
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-night/85 via-night/20 to-transparent p-5">
        <h1 className="rise font-display text-5xl text-bone drop-shadow sm:text-6xl">{title}</h1>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
          <p className="rise text-sand" style={{ animationDelay: "0.1s" }}>{sub}</p>
          {moods.some(Boolean) && (
            <svg viewBox="0 0 140 30" className="rise h-8 w-36" style={{ animationDelay: "0.2s" }} role="img" aria-label="Mood over the last 14 days">
              <polyline fill="none" stroke="#e07a2e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" style={{ animation: "ink 1.4s ease-out both" }}
                points={moods.map((m, i) => `${i * 10 + 5},${m ? 27 - (m - 1) * 6 : 27}`).join(" ")} />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
