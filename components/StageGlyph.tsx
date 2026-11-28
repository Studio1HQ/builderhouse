/** Pixel glyphs for the five event stages (landing timeline + dashboard), in EVENT.timeline order. */
const STAGES: { map: string[]; color: string }[] = [
  { color: "#2fbf5b", map: [ // Registrations open: clipboard with a tick
    "...#####...",
    ".###...###.",
    ".#.#####.#.",
    ".#.......#.",
    ".#.....#.#.",
    ".#....#..#.",
    ".#.#.#...#.",
    ".#..#....#.",
    ".#.......#.",
    ".#########.",
  ] },
  { color: "#5bc0ff", map: [ // Round 1: online build sprint (laptop)
    "..#######..",
    "..#.....#..",
    "..#.##..#..",
    "..#...#.#..",
    "..#.##..#..",
    "..#.....#..",
    "..#######..",
    "...........",
    ".#########.",
    "###########",
  ] },
  { color: "#ff7a2f", map: [ // The Cut: scissors
    "#.......#..",
    ".#.....#...",
    "..#...#....",
    "...#.#.....",
    "....#......",
    "...#.#.....",
    ".###.###...",
    "#..#.#..#..",
    "#..#.#..#..",
    ".##...##...",
  ] },
  { color: "#9b6bff", map: [ // Round 2: the house (in-person finale)
    ".....#.....",
    "....###....",
    "...##.##...",
    "..##...##..",
    ".##.....##.",
    "###########",
    ".#.##.##.#.",
    ".#.##.##.#.",
    ".#...#...#.",
    ".#...#...#.",
    ".#########.",
  ] },
  { color: "#ffd21f", map: [ // Demos & awards: trophy
    ".#########.",
    "##.#####.##",
    "#..#####..#",
    "##.#####.##",
    "...#####...",
    "....###....",
    ".....#.....",
    ".....#.....",
    "...#####...",
    "...#####...",
  ] },
];

export const STAGE_COLORS = STAGES.map((s) => s.color);

export default function StageGlyph({ i, className, color }: { i: number; className?: string; color?: string }) {
  const s = STAGES[i % STAGES.length];
  const W = Math.max(...s.map.map((r) => r.length));
  return (
    <svg className={className} viewBox={`0 0 ${W} ${s.map.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {s.map.flatMap((row, y) => [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={color ?? s.color} /> : null)))}
    </svg>
  );
}
