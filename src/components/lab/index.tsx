"use client";
import dynamic from "next/dynamic";
const L = (f: () => Promise<{ default: React.ComponentType }>) => dynamic(f, { ssr: false, loading: () => <div className="h-64 animate-pulse rounded-3xl bg-dusk" /> });
import type { LabId } from "./ids";
export const LABS: Record<LabId, React.ComponentType> = {
  gradient: L(() => import("./GradientLab")), perceptron: L(() => import("./PerceptronLab")), kmeans: L(() => import("./KMeansLab")),
  qlearn: L(() => import("./QLearnLab")), pid: L(() => import("./PIDLab")), astar: L(() => import("./AStarLab")), kalman: L(() => import("./KalmanLab")),
  quantum: L(() => import("./QuantumLab")), sorting: L(() => import("./SortingLab")),
};
export function Lab({ id }: { id: string }) { const C = (LABS as Record<string, React.ComponentType>)[id]; return C ? <C /> : null; }
