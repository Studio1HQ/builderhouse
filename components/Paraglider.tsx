import { pathsByColor } from "@/lib/pixelPath";
import { hangingPerson } from "@/components/Sprites";

/**
 * Pixel paraglider: an arched wing of ribbed cells (lit leading edge, darker underside) with lines
 * down to the risers, carrying one of the site's walkers (same pixel figure and colours), legs dangling.
 */
type Px = { x: number; y: number; c: string };
const W = 43;

const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

function build(cell: [string, string], v: number) {
  const out: Px[] = [];
  const put = (x: number, y: number, c: string) => out.push({ x, y, c });
  const cx = (W - 1) / 2, tipDrop = 7;
  const topY = (x: number) => Math.round(tipDrop * Math.pow((x - cx) / cx, 2));
  const thickAt = (x: number) => (Math.abs(x - cx) > cx - 4 ? 2 : 3);

  // the walker, 16 wide, hung under the wing
  const { map, pal } = hangingPerson(v);
  const px0 = Math.round(cx - 8), py0 = 17;
  const shoulderL = { x: px0 + 4, y: py0 + 8 }, shoulderR = { x: px0 + 11, y: py0 + 8 };

  // lines (drawn first, so the wing and the person sit on top)
  const line = (ax: number, ay: number, bx: number, by: number, c: string) => {
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 1; i < steps; i++) put(Math.round(ax + ((bx - ax) * i) / steps), Math.round(ay + ((by - ay) * i) / steps), c);
  };
  [1, 8, 15].forEach((ax) => line(ax, topY(ax) + thickAt(ax), shoulderL.x, shoulderL.y, "#8f98a8"));
  [27, 34, 41].forEach((ax) => line(ax, topY(ax) + thickAt(ax), shoulderR.x, shoulderR.y, "#8f98a8"));

  // wing
  for (let x = 0; x < W; x++) {
    const t = topY(x), th = thickAt(x), base = cell[Math.floor((x + 1) / 3) % 2];
    for (let k = 0; k < th; k++) put(x, t + k, k === 0 ? shade(base, 1.35) : k === th - 1 ? shade(base, 0.62) : base);
    if ((x + 1) % 3 === 0 && x > 1 && x < W - 2) put(x, t + th - 1, shade(base, 0.45));
  }

  // person
  map.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) put(px0 + x, py0 + y, pal[c]); }));
  // harness straps from the risers to the waist
  put(shoulderL.x, shoulderL.y, "#2a2a33"); put(shoulderR.x, shoulderR.y, "#2a2a33");
  return { px: out, h: py0 + map.length };
}

// later pixels paint over earlier ones (lines under wing and pilot)
const dedupe = (px: Px[]) => { const m = new Map<string, Px>(); px.forEach((p) => m.set(`${p.x},${p.y}`, p)); return [...m.values()]; };

export default function Paraglider({ className, colors = ["#e5484d", "#ff8a5b"], v = 0 }: { className?: string; colors?: [string, string]; v?: number }) {
  const { px, h } = build(colors, v);
  return (
    <svg className={className} viewBox={`0 0 ${W} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {pathsByColor(dedupe(px)).map((g) => <path key={g.c} d={g.d} fill={g.c} />)}
    </svg>
  );
}
