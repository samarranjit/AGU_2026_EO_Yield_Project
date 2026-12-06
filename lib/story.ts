export type Side = "left" | "right" | "center";

export type Chapter = {
  id: string;
  node: string;
  label: string;
  title: string;
  color: string;
  side: Side;
  /** scroll length of the chapter, in viewport heights */
  len: number;
  /** where the stem sits (fraction of width) while the branch is open */
  stem: number;
  /** local progress values where a scroll gesture comes to rest (each one is a finished step of the story) */
  stops: number[];
};

/** horizontal tracks: progress range inside a chapter and number of slides. Every multi-step section
 *  (Data, Model, Results) glides sideways one slide per scroll step. */
export const TRACKS = {
  data: { a: 0.4, b: 0.86, n: 5 },
  model: { a: 0.4, b: 0.86, n: 6 },
  results: { a: 0.4, b: 0.86, n: 6 },
} as const;
const slideStops = (t: { a: number; b: number; n: number }) =>
  Array.from({ length: t.n }, (_, k) => Number((t.a + ((t.b - t.a) * k) / (t.n - 1)).toFixed(4)));

/** section colours follow the printed poster */
export const SECTION = { data: "#2E7F7A", model: "#2F7D4F", study: "#4F7A2A", results: "#B35A12", next: "#6B5B95" };

export const CHAPTERS: Chapter[] = [
  { id: "hero", node: "", label: "", title: "", color: "#1E4636", side: "center", len: 3.6, stem: 0.5, stops: [0, 0.5] },
  { id: "data", node: "1", label: "Data", title: "Imagery and yield labels", color: SECTION.data, side: "left", len: 8, stem: 0.9, stops: slideStops(TRACKS.data) },
  { id: "model", node: "2", label: "Model", title: "Prithvi-EO-2.0 foundation model + soil–weather refiner", color: SECTION.model, side: "right", len: 9, stem: 0.07, stops: slideStops(TRACKS.model) },
  { id: "study", node: "3", label: "Study area", title: "Where we trained and tested", color: SECTION.study, side: "left", len: 5.2, stem: 0.9, stops: [0.86] },
  { id: "results", node: "4", label: "Results", title: "Three questions, three tests", color: SECTION.results, side: "right", len: 9, stem: 0.07, stops: slideStops(TRACKS.results) },
  { id: "next", node: "5", label: "Next steps", title: "Where this goes next", color: SECTION.next, side: "left", len: 4.4, stem: 0.9, stops: [0.86] },
  { id: "end", node: "", label: "", title: "", color: "#1E4636", side: "center", len: 4, stem: 0.5, stops: [0.4, 0.82] },
];

export const STARTS: number[] = CHAPTERS.reduce<number[]>((acc, c, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + CHAPTERS[i - 1].len);
  return acc;
}, []);
/** every resting point, as scroll positions in viewport heights */
export const STOPS: { t: number; chapter: number }[] = CHAPTERS.flatMap((c, i) => c.stops.map((p) => ({ t: STARTS[i] + p * c.len, chapter: i })));
export const TOTAL = CHAPTERS.reduce((s, c) => s + c.len, 0);

/** phases inside one chapter's local progress p (0..1) */
export const PH = {
  travel: [0, 0.1] as const,
  shiftIn: [0.08, 0.18] as const,
  branchOut: [0.18, 0.3] as const,
  content: [0.3, 0.9] as const,
  branchIn: [0.9, 0.96] as const,
  shiftOut: [0.94, 1.0] as const,
};

export const MOBILE_MAX = 820;
export const isCompact = (W: number) => W < MOBILE_MAX;
/** y of the node the camera is following (px from the top of the screen) */
/** height of the top navbar (px); cards are centred in the space below it */
export const navH = (W: number) => (isCompact(W) ? 52 : 58);
export const anchorOf = (W: number, H: number) => (isCompact(W) ? navH(W) + (H - navH(W)) / 2 : H * 0.5);

export function geo(i: number, W: number, H: number) {
  const c = CHAPTERS[i];
  const compact = isCompact(W);
  const anchorY = anchorOf(W, H);
  if (compact) {
    // phone: slim stem down the left edge, one full-height card to its right
    const stemX = c.side === "center" ? W / 2 : 20;
    const left = 46;
    const right = W - 10;
    return { compact, anchorY, stemX, left, right, width: right - left, top: navH(W) + 4, height: H - navH(W) - 8, dx: left - 8 - stemX, dy: 0 };
  }
  const stemX = c.side === "center" ? W / 2 : c.stem * W;
  const gap = Math.max(90, W * 0.065);
  const pad = Math.max(24, W * 0.03);
  let left = pad;
  let right = W - pad;
  if (c.side === "right") left = stemX + gap;
  if (c.side === "left") right = stemX - gap;
  const short = H < 820;
  const top = Math.max(H * (short ? 0.055 : 0.09), navH(W) + 14);
  const height = Math.min(H * (short ? 0.89 : 0.84), H - top - H * 0.035);
  const headY = top + 42;
  return {
    compact,
    anchorY,
    stemX,
    left,
    right,
    width: right - left,
    top,
    height,
    dx: c.side === "right" ? left - 18 - stemX : right + 18 - stemX,
    dy: H * 0.5 - headY,
  };
}

/* ---------------------------------------------------------------- data (all numbers come from the poster) */
export const STATS = {
  unseen: {
    y2024: { r2: 0.81, mae: 3.5, xgb: 0.64 },
    y2025: { r2: 0.78, mae: 3.8, xgb: 0.6 },
  },
  states: {
    ohio: { years: "2020–2025", sw: { r2: 0.48, mae: 3.3 }, pe: { r2: 0.35, mae: 3.7 }, xgb: { r2: 0.4, mae: 3.9 } },
    sd: { years: "2014–2024", sw: { r2: 0.42, mae: 5.0 }, pe: { r2: 0.33, mae: 5.5 }, xgb: { r2: 0.2, mae: 9.3 } },
  },
  /** county mean vs NASS, 2024, counties with at least 100 soybean pixels */
  county: [
    { key: "five", name: "5 trained states", sub: "2024 · unseen year", r2: 0.86, mae: 3.0, n: 277, color: "#1E4636", mark: "●" },
    { key: "oh", name: "Ohio", sub: "2024 · unseen state-year", r2: 0.58, mae: 3.8, n: 60, color: "#A4552A", mark: "■" },
    { key: "sd", name: "South Dakota", sub: "2024 · unseen state-year", r2: 0.57, mae: 4.9, n: 36, color: "#8E836C", mark: "●" },
  ],
};
