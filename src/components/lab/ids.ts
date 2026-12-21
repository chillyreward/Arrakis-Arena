/** Every interactive lab a lesson can embed. Kept in a plain .ts file so tests can read it. */
export const LAB_IDS = ["gradient", "perceptron", "kmeans", "qlearn", "pid", "astar", "kalman", "quantum", "sorting"] as const;
export type LabId = (typeof LAB_IDS)[number];
