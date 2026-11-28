import { iconMap } from "@/components/Sprites";

/**
 * Dark pixel mosaic header: faint tiles tinted with the domain colour, the icon
 * laid in solid colour tiles with a highlight edge; a few tiles shimmer.
 */
export default function Mosaic({ icon, color, seed = 1, className }: { icon: string; color: string; seed?: number; className?: string }) {
  const W = 31, H = 17;
  const map = iconMap(icon) || [];
  const iw = Math.max(...map.map((r) => r.length), 0), ih = map.length;
  const ox = Math.floor((W - iw) / 2), oy = Math.floor((H - ih) / 2);
  const on = (x: number, y: number) => { const iy = y - oy, ix = x - ox; return iy >= 0 && iy < ih && ix >= 0 && ix < iw && map[iy][ix] === "#"; };
  let s = seed * 7919;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tiles: { x: number; y: number; fill: string; op: number; tw: boolean; d: number }[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (on(x, y)) {
      const lit = !on(x - 1, y) || !on(x, y - 1); // top-left edge highlight
      tiles.push({ x, y, fill: lit ? "#ffffff" : color, op: 1, tw: false, d: 0 });
      continue;
    }
    // falloff toward the edges keeps the icon the focal point
    const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
    const fall = Math.max(0, 1 - Math.hypot(dx, dy) * 0.75);
    const op = 0.05 + fall * 0.22 * (0.5 + rnd());
    tiles.push({ x, y, fill: color, op, tw: rnd() > 0.95, d: Math.round(rnd() * 3200) });
  }
  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width={W} height={H} fill="#07080d" />
      {tiles.map((t, i) => (
        <rect
          key={i} x={t.x + 0.08} y={t.y + 0.08} width={0.84} height={0.84} fill={t.fill} opacity={t.op}
          className={t.tw ? "mz-tw" : undefined} style={t.tw ? { animationDelay: `${t.d}ms` } : undefined}
        />
      ))}
    </svg>
  );
}
