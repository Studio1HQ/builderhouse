/**
 * Animated single-colour pixel glyphs for the domain cards (11×11 grid, 4 frames).
 * Frames swap with a stepped CSS animation, so the art "moves" like a sprite.
 */
/** One colour per domain, in EVENT.domains order (landing cards + dashboard). */
export const TRACK_COLORS = ["#ff7a2f", "#5bc0ff", "#2fbf5b", "#ffd21f", "#7be05a", "#4d7cff"];

type P = [number, number];
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const rect = (x0: number, y0: number, x1: number, y1: number, fill = false): P[] =>
  range(y0, y1).flatMap((y) => range(x0, x1).filter((x) => fill || y === y0 || y === y1 || x === x0 || x === x1).map((x) => [x, y] as P));

// AI — a spark that pulses
const spark = (r: number): P[] => {
  const pts: P[] = [];
  for (let k = 0; k <= r; k++) pts.push([5 + k, 5], [5 - k, 5], [5, 5 + k], [5, 5 - k]);
  if (r >= 3) pts.push([4, 4], [6, 4], [4, 6], [6, 6]);
  if (r >= 5) pts.push([2, 2], [8, 2], [2, 8], [8, 8]);
  return pts;
};
// Web3 — a chain of blocks, a new block gets mined
const chain = (k: number): P[] => [
  ...rect(0, 4, 2, 6, k === 0 || k === 3), [3, 5], ...rect(4, 4, 6, 6, k === 1 || k === 3), [7, 5], ...rect(8, 4, 10, 6, k === 2 || k === 3),
];
// Cybersecurity — a padlock clicks shut, keyhole blinks
const lock = (open: boolean, hole: boolean): P[] => {
  const top = open ? -1 : 0;
  const shackle: P[] = [[4, top + 1], [5, top + 1], [6, top + 1], ...range(top + 2, open ? 2 : 4).map((y) => [3, y] as P), ...range(top + 2, open ? 1 : 4).map((y) => [7, y] as P)];
  return [...shackle.filter(([, y]) => y >= 0), ...rect(1, 5, 9, 10), ...(hole ? [[5, 7], [5, 8]] as P[] : [])];
};
// FinTech — a bar chart that climbs
const bars = (h: number[]): P[] => [...range(0, 10).map((x) => [x, 10] as P), ...h.flatMap((v, i) => range(10 - v, 9).flatMap((y) => [[i * 3, y], [i * 3 + 1, y]] as P[]))];
// Sustainability — a sprout grows from the soil
const SOIL: P[] = range(1, 9).map((x) => [x, 10] as P);
const SPROUT: P[][] = [
  [...SOIL, [5, 9]],
  [...SOIL, ...range(7, 9).map((y) => [5, y] as P), [4, 7], [6, 6]],
  [...SOIL, ...range(5, 9).map((y) => [5, y] as P), [3, 6], [4, 7], [6, 5], [7, 4]],
  [...SOIL, ...range(3, 9).map((y) => [5, y] as P), [2, 5], [3, 5], [3, 6], [4, 7], [6, 5], [7, 4], [7, 3], [8, 3], [4, 2], [6, 2]],
];
// Open Build — </> with a blinking cursor
const BRACKETS: P[] = [[3, 2], [2, 3], [1, 4], [0, 5], [1, 6], [2, 7], [3, 8], [7, 2], [8, 3], [9, 4], [10, 5], [9, 6], [8, 7], [7, 8], [6, 1], [6, 2], [5, 3], [5, 4], [5, 5], [5, 6], [4, 7], [4, 8]];
const cursor: P[] = [[4, 10], [5, 10], [6, 10]];

const FRAMES: Record<string, P[][]> = {
  ai: [spark(1), spark(3), spark(5), spark(3)],
  web3: [chain(0), chain(1), chain(2), chain(3)],
  shield: [lock(true, false), lock(false, false), lock(false, true), lock(false, false)],
  fintech: [bars([2, 4, 3, 5]), bars([3, 5, 5, 7]), bars([4, 6, 7, 9]), bars([3, 6, 8, 10])],
  climate: SPROUT,
  build: [[...BRACKETS, ...cursor], [...BRACKETS, ...cursor], BRACKETS, BRACKETS],
};

export default function TrackGlyph({ icon, color, className }: { icon: string; color: string; className?: string }) {
  const frames = FRAMES[icon] ?? FRAMES.build;
  return (
    <svg className={className} viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      {frames.map((f, i) => (
        <g key={i} className="trk-f" style={{ animationDelay: `${(i - 4) * 0.55}s` }}>
          {[...new Set(f.map(([x, y]) => `${x}-${y}`))].map((k) => { const [x, y] = k.split("-").map(Number); return <rect key={k} x={x} y={y} width={1.02} height={1.02} fill={color} />; })}
        </g>
      ))}
    </svg>
  );
}
