/**
 * Pixel paraglider: an arched wing of ribbed cells (lit leading edge, darker underside), suspension
 * lines and brake lines down to a seated pilot (helmet with visor, arms up on the brakes, harness,
 * legs forward). Drawn on a 31×27 grid so it stays crisp at any size.
 */
type Px = { x: number; y: number; c: string };
const W = 31, H = 27;

const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

// pilot, 10 wide, placed with its top-left at (11, 16)
// H helmet · V visor · S skin · J suit · K harness · B boots
const PILOT = [
  "...HHHH...",
  "..HHHHHH..",
  "..HVVVVH..",
  ".S.SSSS.S.",
  ".SJJJJJJS.",
  "..JJJJJJ..",
  "..KKKKKK..",
  "..KKKKKJJJ",
  ".......JJB",
  "........BB",
];

function build(cell: [string, string], suit: string, helmet: string): Px[] {
  const out: Px[] = [];
  const put = (x: number, y: number, c: string) => out.push({ x, y, c });
  const cx = (W - 1) / 2, tipDrop = 5;
  const topY = (x: number) => Math.round(tipDrop * Math.pow((x - cx) / cx, 2));
  const thickAt = (x: number) => (Math.abs(x - cx) > cx - 3 ? 2 : 3);

  // suspension + brake lines first, so the wing and pilot sit on top
  const line = (ax: number, ay: number, bx: number, by: number, c: string) => {
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 1; i < steps; i++) put(Math.round(ax + ((bx - ax) * i) / steps), Math.round(ay + ((by - ay) * i) / steps), c);
  };
  [2, 8, 15, 22, 28].forEach((ax) => line(ax, topY(ax) + thickAt(ax), ax < cx ? 13 : ax > cx ? 18 : 15, 20, "#9aa3b2"));
  line(0, topY(0) + 2, 12, 19, "#c3c9d4"); // brake lines to the hands
  line(30, topY(30) + 2, 19, 19, "#c3c9d4");

  // wing: lit leading edge, cell colour, darker underside, rib seams
  for (let x = 0; x < W; x++) {
    const t = topY(x), th = thickAt(x), base = cell[Math.floor((x + 1) / 3) % 2];
    for (let k = 0; k < th; k++) put(x, t + k, k === 0 ? shade(base, 1.35) : k === th - 1 ? shade(base, 0.62) : base);
    if ((x + 1) % 3 === 0 && x > 1 && x < W - 2) put(x, t + th - 1, shade(base, 0.45));
  }

  // pilot
  const pal: Record<string, string> = { H: helmet, V: "#1b2a4a", S: "#f2c9a0", J: suit, K: "#2a2a33", B: "#1a1a1f" };
  PILOT.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) put(11 + x, 16 + y, pal[c]); }));
  put(14, 16, shade(helmet, 1.4)); // helmet shine
  return out;
}

export default function Paraglider({ className, colors = ["#e5484d", "#ff8a5b"], suit = "#1a7fe8", helmet = "#ffd21f" }: {
  className?: string; colors?: [string, string]; suit?: string; helmet?: string;
}) {
  const px = build(colors, suit, helmet);
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true">
      {px.map((p, i) => <rect key={i} x={p.x} y={p.y} width={1.02} height={1.02} fill={p.c} />)}
    </svg>
  );
}
