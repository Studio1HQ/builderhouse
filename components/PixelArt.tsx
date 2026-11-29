import { pathsByColor } from "@/lib/pixelPath";

// Static pixel-art pieces (sun, clouds, grass) rendered as crisp SVG.

type Px = { x: number; y: number; c: string };

function Grid({ w, h, px, className }: { w: number; h: number; px: Px[]; className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {pathsByColor(px).map((g) => <path key={g.c} d={g.d} fill={g.c} />)}
    </svg>
  );
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/* ---------- Sun: still body, rays and rings radiate outward ---------- */
const SUN_BODY: Px[] = (() => {
  const S = 23, c = 11.5, R = 10.5;
  const ramp = ["#f08a00", "#ffae00", "#ffcc1a", "#ffe45c", "#fff6c2"];
  const px: Px[] = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (x + 0.5 - c) / R, dy = (y + 0.5 - c) / R, rr = dx * dx + dy * dy;
    if (rr > 1) continue;
    const z = Math.sqrt(1 - rr);
    const sh = -0.45 * dx - 0.5 * dy + 0.75 * z;
    const lv = Math.max(0, Math.min(4, Math.floor((0.2 + 0.8 * sh) * 4.6 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.8)));
    px.push({ x, y, c: rr > 0.86 ? (dx + dy > 0 ? ramp[0] : ramp[1]) : ramp[lv] });
  }
  return px;
})();
const SUN_RAYS: Px[] = (() => {
  const c = 22.5;
  const px: Px[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, long = k % 2 === 0;
    const r0 = 14, r1 = long ? 21 : 18;
    for (let r = r0; r <= r1; r += 0.6) {
      const x = Math.floor(c + Math.cos(a) * r), y = Math.floor(c + Math.sin(a) * r);
      px.push({ x, y, c: r < r0 + 2 ? "#ffd21f" : "#ffc21a" });
    }
  }
  return px;
})();
const SUN_RING: Px[] = (() => {
  const S = 45, c = 22.5, R = 20;
  const px: Px[] = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
    if (d > R - 0.6 && d < R + 0.6 && (x + y) % 2 === 0) px.push({ x, y, c: "#ffe066" });
  }
  return px;
})();
export function Sun({ className }: { className?: string }) {
  return (
    <span className={`sun-wrap ${className ?? ""}`} aria-hidden="true">
      <Grid w={45} h={45} px={SUN_RING} className="sun-ring r1" />
      <Grid w={45} h={45} px={SUN_RING} className="sun-ring r2" />
      <Grid w={45} h={45} px={SUN_RAYS} className="sun-rays" />
      <Grid w={23} h={23} px={SUN_BODY} className="sun-body" />
    </span>
  );
}

const CLOUDS: { w: number; h: number; base: number; puffs: [number, number, number][] }[] = [
  // puffs sit at least 1px below the top edge so the outline is never clipped
  { w: 56, h: 25, base: 22, puffs: [[10, 17, 6], [19, 13, 8], [30, 11, 9.5], [41, 14, 7.5], [49, 18, 5], [25, 18, 7], [37, 18, 6.5]] },
  { w: 40, h: 19, base: 16, puffs: [[8, 12, 5], [16, 9, 6.5], [25, 9, 6], [32, 12, 4.5], [20, 13, 5.5]] },
];
const CLOUD_RAMP = ["#b6cde6", "#d3e3f3", "#eaf2fb", "#f8fbff", "#ffffff"];

export function PixelCloud({ className, variant = 0 }: { className?: string; variant?: 0 | 1 }) {
  const s = CLOUDS[variant];
  // nearest puff gives a surface normal for shading
  const sample = (x: number, y: number) => {
    if (y > s.base) return null;
    let best: [number, number, number] | null = null, bd = -1e9;
    for (const p of s.puffs) { const d = p[2] - Math.hypot(x + 0.5 - p[0], y + 0.5 - p[1]); if (d > bd) { bd = d; best = p; } }
    return bd >= 0 ? { p: best!, d: bd } : null;
  };
  const px: Px[] = [];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const hit = sample(x, y);
    if (hit) {
      const [cx, cy, r] = hit.p;
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let sh = -0.45 * nx - 0.75 * ny + 0.5 * nz;           // light from the top-left
      sh -= Math.max(0, (y - (s.base - 4)) / 4) * 0.6;       // flat, shaded underside
      const lv = Math.max(0, Math.min(4, Math.floor((sh + 0.55) * 3.2 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.9)));
      px.push({ x, y, c: CLOUD_RAMP[lv] });
    } else if (sample(x + 1, y) || sample(x - 1, y) || sample(x, y + 1) || sample(x, y - 1)) {
      px.push({ x, y, c: "#9dbfe3" }); // soft blue outline
    }
  }
  return <Grid w={s.w} h={s.h} px={px} className={className} />;
}

/** Repeating pixel grass + layered soil strip as a CSS background. */
export function grassTile() {
  const W = 64, H = 24;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rects: string[] = [];
  const put = (x: number, y: number, c: string) => rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`);
  const G = ["#2f7a32", "#3d9140", "#5aa846", "#78c457", "#a2dc7a"];
  for (let x = 0; x < W; x++) {
    // blades of varying height with a lit tip
    const h = 2 + Math.floor(rnd() * 6);
    for (let y = 9 - h; y < 9; y++) put(x, y, y === 9 - h ? G[4] : y < 6 ? G[3] : rnd() > 0.5 ? G[2] : G[3]);
    put(x, 9, G[2]);
    put(x, 10, rnd() > 0.4 ? G[1] : G[2]);
    put(x, 11, G[0]);
    for (let y = 12; y < H; y++) {
      const r = rnd();
      const base = y < 15 ? "#6b4321" : y < 19 ? "#5a3719" : "#472b13";
      put(x, y, r > 0.93 ? "#8c8c8c" : r > 0.86 ? "#a8743f" : r > 0.8 ? "#2f1c0c" : base);
    }
  }
  // flowers and pebbles
  for (let k = 0; k < 5; k++) {
    const x = Math.floor(rnd() * (W - 2)) + 1;
    put(x, 2, ["#ffd21f", "#ff8fb1", "#ffffff"][k % 3]);
    put(x, 3, "#3d9140");
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges">${rects.join("")}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Pixel soil cross-section with stones and gravel, as a repeating CSS background. */
export function soilTile() {
  const W = 48, H = 48;
  let seed = 913;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const g = new Map<number, string>();
  const DIRT = ["#2a190c", "#33200f", "#3b2613", "#452d17"];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = Math.floor(rnd() * 10);
    g.set(y * W + x, n > 8 ? DIRT[3] : n > 6 ? DIRT[0] : n > 3 ? DIRT[2] : DIRT[1]);
  }
  // stones: shaded blobs with a dark outline
  const STONE = ["#3d3a38", "#5c5753", "#7d7770", "#a29b92", "#c4bdb2"];
  for (let k = 0; k < 9; k++) {
    const cx = rnd() * W, cy = rnd() * H, rx = 1.6 + rnd() * 2.8, ry = 1.2 + rnd() * 1.8;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
      const X = ((x % W) + W) % W, Y = ((y % H) + H) % H;
      if (d <= 1) {
        const sh = -dx * 0.5 - dy * 0.7;
        g.set(Y * W + X, STONE[Math.max(1, Math.min(4, Math.round(2 + sh * 1.6)))]);
      } else if (d <= 1.6 && dy > -0.2) g.set(Y * W + X, "#1e1209");
    }
  }
  // gravel specks
  for (let k = 0; k < 40; k++) g.set(Math.floor(rnd() * H) * W + Math.floor(rnd() * W), rnd() > 0.5 ? "#8a7f72" : "#6b4a2b");
  const rects: string[] = [];
  g.forEach((c, i) => rects.push(`<rect x="${i % W}" y="${Math.floor(i / W)}" width="1" height="1" fill="${c}"/>`));
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges">${rects.join("")}</svg>`)}")`;
}
