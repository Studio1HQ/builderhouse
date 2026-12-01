import { pathsByColor } from "@/lib/pixelPath";
/** Pixel glyphs for the event stages (landing timeline + dashboard); each EVENT.timeline step names its glyph. */
const STAGES: { map: string[]; alt: string[]; color: string }[] = [
  { color: "#2fbf5b", alt: [
    "...#####...",
    ".###...###.",
    ".#.#####.#.",
    ".#.......#.",
    ".#.......#.",
    ".#.......#.",
    ".#.#.....#.",
    ".#..#....#.",
    ".#.......#.",
    ".#########.",
  ], map: [ // Registrations open: clipboard with a tick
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
  { color: "#5bc0ff", alt: [
    "..#######..",
    "..#.....#..",
    "..#.###.#..",
    "..#.....#..",
    "..#.#.#.#..",
    "..#.....#..",
    "..#######..",
    "...........",
    ".#########.",
    "###########",
  ], map: [ // Round 1: online build sprint (laptop)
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
  { color: "#ff7a2f", alt: [
    "...#...#...",
    "...#...#...",
    "....#.#....",
    "....#.#....",
    ".....#.....",
    "....#.#....",
    ".###.###...",
    "#..#.#..#..",
    "#..#.#..#..",
    ".##...##...",
  ], map: [ // The Cut: scissors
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
  { color: "#9b6bff", alt: [
    ".........#.",
    "....###.#..",
    "...##.##...",
    "..##...##..",
    ".##.....##.",
    "###########",
    ".#.##.##.#.",
    ".#.##.##.#.",
    ".#...#...#.",
    ".#...#...#.",
    ".#########.",
  ], map: [ // Round 2: the house (in-person finale)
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
  { color: "#ffd21f", alt: [
    ".#########.",
    "##.##.##.##",
    "#..#####..#",
    "##.#####.##",
    "...#####...",
    "....###....",
    ".....#.....",
    ".....#.....",
    "...#####...",
    "...#####...",
  ], map: [ // Demos & awards: trophy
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

function Frame({ map, color, className }: { map: string[]; color: string; className?: string }) {
  const d = pathsByColor(map.flatMap((row, y) => [...row].flatMap((c, x) => (c === "#" ? [{ x, y, c: "c" }] : []))))[0]?.d;
  return <g className={className}><path d={d} fill={color} /></g>;
}

/** Two-frame pixel animation (stepped, like a sprite); `still` renders frame A only. */
export default function StageGlyph({ i, className, color, still = false }: { i: number; className?: string; color?: string; still?: boolean }) {
  const s = STAGES[i % STAGES.length];
  const W = Math.max(...s.map.map((r) => r.length));
  const c = color ?? s.color;
  return (
    <svg className={`stg ${className ?? ""}`} viewBox={`0 0 ${W} ${s.map.length}`} shapeRendering="crispEdges" aria-hidden="true" style={{ ["--stg-d" as string]: `${-i * 0.37}s` }}>
      <Frame map={s.map} color={c} className={still ? "" : "stg-a"} />
      {!still && <Frame map={s.alt} color={c} className="stg-b" />}
    </svg>
  );
}
