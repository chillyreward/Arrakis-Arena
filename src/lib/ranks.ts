/** Fremen ranks, earned by finishing lessons across every Path. */
export const RANKS = [
  { at: 0, name: "Water-carrier" }, { at: 3, name: "Sietch initiate" }, { at: 8, name: "Sandwalker" }, { at: 15, name: "Fedaykin" },
  { at: 24, name: "Sayyadina" }, { at: 36, name: "Naib" }, { at: 50, name: "Muad'Dib" },
];
export function rankFor(lessonsDone: number) {
  let r = RANKS[0];
  for (const x of RANKS) if (lessonsDone >= x.at) r = x;
  return r;
}
