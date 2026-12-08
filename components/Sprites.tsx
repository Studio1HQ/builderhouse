import { pathsByColor } from "@/lib/pixelPath";
// Pixel sprites. Hand-drawn maps ("." = transparent) and procedural, shaded art.
// Shared light direction: upper-left (matches the planets).

type Palette = Record<string, string>;
type Px = { x: number; y: number; c: string };
type SP = { className?: string; style?: React.CSSProperties };

function prng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function hash2(x: number, y: number, s = 0) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

/** Renders pixels as one path per colour (same-colour runs merged): tiny markup, identical look. */
function Pix({ w, h, px, className, style }: { w: number; h: number; px: Px[] } & SP) {
  const seen = new Map<number, Px>();
  px.forEach((p) => seen.set(p.y * w + p.x, p)); // last write wins, like painting
  return (
    <svg className={className} style={style} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden="true">
      {pathsByColor([...seen.values()]).map((g) => <path key={g.c} d={g.d} fill={g.c} />)}
    </svg>
  );
}

export function Sprite({ map, pal, className, style }: { map: string[]; pal: Palette } & SP) {
  const px: Px[] = [];
  map.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) px.push({ x, y, c: pal[ch] }); }));
  return <Pix w={Math.max(...map.map((r) => r.length))} h={map.length} px={px} className={className} style={style} />;
}

const dSeg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const vx = bx - ax, vy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)));
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
};
function outline(w: number, h: number, filled: (x: number, y: number) => boolean, color: string): Px[] {
  const out: Px[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (filled(x, y)) continue;
    if (filled(x + 1, y) || filled(x - 1, y) || filled(x, y + 1) || filled(x, y - 1)) out.push({ x, y, c: color });
  }
  return out;
}

/* ===================== Astronaut (procedural, matched to the reference image) ===================== */
/* mic = true: the right arm is raised and holds a megaphone up to the helmet (the sprite is 8 pixels wider for the cone) */
// megaphone, side view: mouthpiece at the helmet, cone flaring to the right, wide rim at the end
const megaphone = (x: number, y: number) => {
  const dy = Math.abs(y - 11);
  if (x >= 25 && x < 27) return dy < 1.5;
  if (x >= 27 && x < 36) return dy < 1.6 + (x - 27) * 0.36;
  return x >= 36 && x < 38 && dy < 5.6;
};
/* S = detail. 1 is the site's sprite (32 x 46). Higher values draw the same figure on a grid S times finer:
   smoother curves, dithered shading and a thicker outline. Every measurement below is in S = 1 pixels. */
const buildAstronaut = (mic = false, S = 1, flat = false, back = false) => {
  const W = (mic ? 40 : 32) * S, H = 46 * S;
  const id = new Int8Array(W * H).fill(-1);
  const rrect = (x: number, y: number, x0: number, y0: number, x1: number, y1: number, r: number) => {
    const cx = Math.max(x0 + r, Math.min(x, x1 - r)), cy = Math.max(y0 + r, Math.min(y, y1 - r));
    return Math.hypot(x - cx, y - cy) <= r;
  };
  // back → front
  const parts: ((x: number, y: number) => boolean)[] = [
    (x, y) => !back && rrect(x, y, 3, 15, 10.5, 31, 2),                              // 0 backpack
    (x, y) => mic ? dSeg(x, y, 22.5, 23.5, 27.5, 25.5) < 2.6 || dSeg(x, y, 27.5, 25.5, 29.2, 18.6) < 2.4 : dSeg(x, y, 22.5, 23, 26.5, 30.5) < 2.7, // 1 right arm
    (x, y) => dSeg(x, y, 18.5, 33, 21.5, 41.5) < 3.1,                        // 2 right leg
    (x, y) => dSeg(x, y, 12.5, 33, 9, 39.5) < 3.1,                           // 3 left leg
    (x, y) => rrect(x, y, 8.5, 20, 23.5, 34, 3),                             // 4 torso
    (x, y) => dSeg(x, y, 9, 22.5, 6, 30) < 2.6 || dSeg(x, y, 6, 30, 8.5, 34) < 2.4, // 5 left arm (bent)
    (x, y) => Math.hypot(x - 16, y - 11.5) < 11,                             // 6 helmet
    (x, y) => mic && (megaphone(x, y) || dSeg(x, y, 29.5, 13, 29.5, 16.4) < 0.9), // 7 megaphone and its handle
  ];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) parts.forEach((f, i) => { if (f((x + 0.5) / S, (y + 0.5) / S)) id[y * W + x] = i; });
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : id[y * W + x]);
  // flat = the poster look: a cream suit in few flat tones with slate-blue trim, instead of the site's tan
  const SUIT = flat ? ["#8d9db3", "#cbd0d2", "#f1ead3", "#f1ead3", "#fffbee"] : ["#8f7a52", "#bda57a", "#dcc99a", "#f3e3b5", "#fff4d6"];
  const TRIM = flat ? "#6f86a3" : null, INK = flat ? "#0c1738" : "#14202f";
  const SLATE = ["#2c3a48", "#3b4d5e", "#4d6273", "#627a8c", "#7a93a5"];
  const px: Px[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = at(x, y);
    if (p < 0) continue;
    const u = (x + 0.5) / S, v = (y + 0.5) / S, ux = Math.floor(u), uy = Math.floor(v); // position in S = 1 pixels
    // visor: large dark oval with a cyan glint at the upper right
    if (p === 6 && !back) {
      const vx = (u - 16.5) / 7.8, vy = (v - 11.5) / 6.6, vr = vx * vx + vy * vy;
      if (vr < 1) {
        let c = vy > 0.35 ? "#1b3552" : "#22405f";
        if (vr > 0.82) c = "#14263b";
        const ang = Math.atan2(vy, vx);
        if (vr > 0.42 && vr < 0.74 && ang > -1.45 && ang < -0.35) c = "#8ecde0";
        if ((ux === 12 && uy === 9) || (ux === 13 && uy === 9)) c = "#4f7fa6";
        px.push({ x, y, c });
        continue;
      }
    }
    if (p === 7) {
      const t = v - 11; // above (negative) or below the megaphone's centre line
      let c: string;
      if (!megaphone(u, v)) c = ux <= 28 ? "#4d6273" : "#2c3a48";                          // handle
      else if (u >= 36) c = t < -2 ? "#ff6b6f" : t < 2.5 ? "#e5484d" : "#b5343a";          // red rim
      else if (u < 27) c = t < 0 ? "#8b9099" : "#62676f";                                  // mouthpiece
      else if (ux === 27) c = "#3b4d5e";                                                   // collar
      else { const k = t / (1.6 + (u - 27) * 0.36); c = k < -0.35 ? "#ffffff" : k < 0.3 ? "#e6e9ee" : "#b4bac4"; } // white cone, lit from above
      px.push({ x, y, c });
      continue;
    }
    let d = 0;
    while (d < 3 * S && at(x + d + 1, y + d + 1) === p) d++;
    let lit = false, edge = false;
    for (let k = 1; k <= S; k++) {
      if (at(x - k, y) !== p || at(x, y - k) !== p) lit = true;
      if ([at(x + k, y), at(x, y + k)].some((q) => q >= 0 && q < p)) edge = true;
    }
    // shade by depth from the lower-right edge; on finer grids the steps are dithered into each other
    let lv = S === 1 ? d : Math.max(0, Math.min(3, Math.floor(d / S + (bayer(x, y) - 0.5) * 0.9)));
    if (flat) lv = edge ? 0 : d === 0 ? 1 : 3; // poster look: one soft shadow band, a slate line where parts overlap
    else {
      if (lit && lv >= 2) lv = 4;
      if (edge) lv = Math.min(lv, 1);
    }
    let c = (p === 0 ? SLATE : SUIT)[lv];
    // collar ring under the helmet
    if (p === 4 && uy <= 21) c = TRIM ?? SUIT[Math.max(1, lv - 1)];
    // belt
    if (p === 4 && (uy === 31 || uy === 32)) c = TRIM ?? SUIT[1];
    // gloves + boots
    if ((p === 5 && uy >= 32) || (p === 1 && (mic ? uy <= 20 : uy >= 29))) c = SUIT[Math.max(0, lv - 1)];
    if ((p === 2 && uy >= 40) || (p === 3 && uy >= 38)) c = SLATE[Math.max(1, lv)];
    // knee bands
    if ((p === 2 && uy === 37) || (p === 3 && uy === 36)) c = TRIM ?? SUIT[1];
    px.push({ x, y, c });
  }
  // one S = 1 pixel, as an S x S block
  const block = (bx: number, by: number, c: string) => { for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) px.push({ x: bx * S + sx, y: by * S + sy, c }); };
  if (back) {
    // seen from behind: the backpack covers the torso
    for (let y = 21; y <= 31; y++) for (let x = 10; x <= 21; x++) block(x, y, y === 21 || x === 10 ? SLATE[4] : y === 31 || x === 21 ? SLATE[1] : SLATE[2]);
    block(12, 23, "#e5484d"); block(12, 25, "#7be05a");
  } else {
    // chest panel with the Studio1 mark (bar + stepped "1")
    for (let y = 23; y <= 28; y++) for (let x = 12; x <= 18; x++) block(x, y, y === 23 || x === 12 ? "#7a93a5" : "#4d6273");
    [[14, 24], [14, 25], [14, 26], [14, 27], [15, 27], [17, 24], [17, 25], [17, 26], [17, 27], [16, 25]].forEach(([x, y]) => block(x, y, "#f3e3b5"));
    // backpack light
    block(5, 18, "#e5484d"); block(5, 20, "#7be05a");
  }
  if (S === 1) px.push(...outline(W, H, (x, y) => at(x, y) >= 0, INK));
  else {
    const t = Math.max(1, Math.round(S * 0.6)); // outline thickness grows with the detail
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (at(x, y) >= 0) continue;
      let near = false;
      for (let dy = -t; dy <= t && !near; dy++) for (let dx = -t; dx <= t; dx++) if (dx * dx + dy * dy <= t * t + 1 && at(x + dx, y + dy) >= 0) { near = true; break; }
      if (near) px.push({ x, y, c: INK });
    }
  }
  return { W, H, px };
};
const ASTRONAUT = buildAstronaut();
// the megaphone astronaut is only used on posters, so it is drawn on first use (detail = pixels per site pixel)
const micCache = new Map<string, ReturnType<typeof buildAstronaut>>();
export function AstronautMic({ detail = 1, flat = false, ...p }: SP & { detail?: number; flat?: boolean }) {
  const key = `${detail}${flat}`;
  let a = micCache.get(key);
  if (!a) { a = buildAstronaut(true, detail, flat); micCache.set(key, a); }
  return <Pix w={a.W} h={a.H} px={a.px} {...p} />;
}
// the site's astronaut in the poster palette (cream suit, slate-blue trim)
const flatAstro = new Map<boolean, ReturnType<typeof buildAstronaut>>();
export function AstronautFlat({ back = false, ...p }: SP & { back?: boolean }) {
  let a = flatAstro.get(back);
  if (!a) { a = buildAstronaut(false, 1, true, back); flatAstro.set(back, a); }
  return <Pix w={a.W} h={a.H} px={a.px} {...p} />;
}
export const Astronaut = (p: SP) => <Pix w={ASTRONAUT.W} h={ASTRONAUT.H} px={ASTRONAUT.px} {...p} />;

/* ===================== Satellite (gold-foil body, teal solar wings) ===================== */
const SATELLITE = (() => {
  const W = 76, H = 60, cx = 38, cy = 32, th = -0.48, ct = Math.cos(th), st = Math.sin(th);
  const FOIL = ["#6e4f17", "#a37a27", "#d2a443", "#efc96a", "#fde49a"];
  const CAP = ["#8b9099", "#b9bec6", "#dfe2e6", "#f6f7f9"];
  const PANEL = ["#173c4b", "#245a6c", "#357b8c", "#4f9ca7", "#7cc3c4"];
  const px: Px[] = [];
  const kind = new Int8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const u = dx * ct + dy * st, v = -dx * st + dy * ct;
    let c: string | null = null;
    const au = Math.abs(u);
    if (au <= 6.5 && Math.abs(v) <= 8) {
      // body: white cap on top, foil below
      if (v < -3.5) c = CAP[Math.max(0, Math.min(3, Math.round(2.4 - (u + 6.5) / 6 + (bayer(x, y) - 0.5))))];
      else {
        const n = hash2(Math.floor((u + 9) / 2), Math.floor((v + 9) / 2), 3);
        const lv = Math.round(2.2 - (u / 6.5) * 1.2 - (v / 8) * 0.6 + (n - 0.5) * 1.6);
        c = FOIL[Math.max(0, Math.min(4, lv))];
        if (Math.abs(u) < 0.6 || Math.abs(v - 2.5) < 0.5) c = FOIL[1];
      }
      if (Math.abs(u) <= 2 && Math.abs(v - 4) <= 2 && !(Math.abs(u) <= 1 && Math.abs(v - 4) <= 1)) c = "#3b2b12";
    } else if (au > 6.5 && au < 10 && Math.abs(v) < 0.9) {
      c = "#c3c8d0";
    } else if (au >= 10 && au <= 33 && Math.abs(v) <= 6) {
      const cu = (au - 10) % 5.75, cv = (v + 6) % 4;
      if (cu < 0.9 || cv < 0.8 || au > 32.2 || Math.abs(v) > 5.3) c = "#0f222b";
      else {
        const lv = Math.round(3 - (v + 6) / 6 + (u < 0 ? 0.6 : -0.2) + (bayer(x, y) - 0.5) * 0.8);
        c = PANEL[Math.max(0, Math.min(4, lv))];
      }
    } else if (Math.hypot(u, v + 12) < 4.6 && v < -9.5) {
      c = v < -12.5 ? "#f1f2f4" : "#b9bec6";
    } else if (Math.abs(u) < 0.7 && v < -12 && v > -21) {
      c = "#dfe2e6";
    } else if (Math.hypot(u, v + 21.5) < 1.3) {
      c = "#ff6b5a";
    }
    if (c) { px.push({ x, y, c }); kind[y * W + x] = 1; }
  }
  px.push(...outline(W, H, (x, y) => x >= 0 && y >= 0 && x < W && y < H && kind[y * W + x] === 1, "#120d18"));
  return { W, H, px };
})();
export const Satellite = (p: SP) => <Pix w={SATELLITE.W} h={SATELLITE.H} px={SATELLITE.px} {...p} />;

/* ===================== Crew avatar (astronaut portrait) ===================== */
const ACCENTS = ["#f97316", "#1a7fe8", "#5aa846", "#e5484d", "#8b5cf6", "#f5b700"];
function crew(accent: string, seed: number) {
  const W = 40, H = 40, hx = 20, hy = 17, R = 13;
  const L = [-0.55, -0.6, 0.58];
  const SUIT = ["#6f6553", "#a39883", "#d6cfc1", "#f1eee6", "#ffffff"];
  const px: Px[] = [];
  const fill = new Uint8Array(W * H);
  const put = (x: number, y: number, c: string) => { px.push({ x, y, c }); fill[y * W + x] = 1; };
  // shoulders
  for (let y = 27; y < H; y++) for (let x = 0; x < W; x++) {
    const ex = (x + 0.5 - 20) / 18, ey = (y + 0.5 - 42) / 14;
    if (ex * ex + ey * ey <= 1) {
      const nz = Math.sqrt(Math.max(0, 1 - ex * ex - ey * ey));
      const sh = -ex * L[0] * 0.8 + nz * L[2] + 0.2;
      put(x, y, SUIT[Math.max(0, Math.min(4, Math.floor(sh * 4 + (bayer(x, y) - 0.5) * 0.7)))]);
    }
  }
  // accent stripe + patch
  for (let y = 31; y < H; y++) for (let x = 0; x < W; x++) if (fill[y * W + x] && Math.abs(x - 30 + (y - 31) * 0.5) < 1.2) put(x, y, accent);
  [[9, 33], [10, 33], [11, 33], [9, 34], [10, 34], [11, 34]].forEach(([x, y]) => put(x, y, accent));
  put(10, 33, "#ffffff");
  // neck ring
  for (let y = 26; y < 31; y++) for (let x = 11; x < 30; x++) {
    const ex = (x + 0.5 - 20) / 9.5, ey = (y + 0.5 - 28.5) / 2.6;
    if (ex * ex + ey * ey <= 1) put(x, y, ey < -0.2 ? "#c3c8d4" : ex > 0.4 ? "#6b7080" : "#8e93a3");
  }
  // helmet sphere
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = (x + 0.5 - hx) / R, ny = (y + 0.5 - hy) / R, rr = nx * nx + ny * ny;
    if (rr > 1) continue;
    const nz = Math.sqrt(1 - rr);
    const vx = (x + 0.5 - 19) / 9.2, vy = (y + 0.5 - 18) / 7.4, vr = vx * vx + vy * vy;
    if (vr < 1) {
      let c = vy < -0.3 ? "#1f467f" : vy < 0.3 ? "#132a52" : "#0b1630";
      if (vr > 0.86) c = "#2c313c";
      else if (vx < -0.1 && vy < -0.1 && vr > 0.35 && vr < 0.62) c = "#9fd4ff";
      else if (vx > 0.35 && vy > 0.15 && vr < 0.55) c = hash2(x, y, seed) > 0.5 ? "#2a4f8a" : "#1f467f";
      put(x, y, c);
      continue;
    }
    const sh = nx * L[0] + ny * L[1] + nz * L[2];
    put(x, y, SUIT[Math.max(0, Math.min(4, Math.floor((0.15 + 0.85 * Math.max(0, sh)) * 4.6 + (bayer(x, y) - 0.5) * 0.7)))]);
  }
  // visor reflections: two stars and a tiny planet in the accent colour
  put(23, 15, "#ffffff"); put(14, 21, "#cfe3ff");
  put(24, 21, accent); put(25, 21, accent); put(24, 22, accent);
  // helmet light + side bolt
  put(20, 5, accent); put(31, 17, "#6b7080"); put(31, 18, "#4d5160");
  px.push(...outline(W, H, (x, y) => x >= 0 && y >= 0 && x < W && y < H && fill[y * W + x] === 1, "#141019"));
  return { W, H, px };
}
const CREW = ACCENTS.map((a, i) => crew(a, i));
export const CrewAvatar = ({ i = 0, ...p }: { i?: number } & SP) => {
  const c = CREW[i % CREW.length];
  return <Pix w={c.W} h={c.H} px={c.px} {...p} />;
};

/* ===================== Rocket (body + 2 flame frames) ===================== */
const ROCKET_PAL: Palette = {
  K: "#151925", W: "#f4f6fb", L: "#c9d0dc", G: "#8a94a6", R: "#e5484d", r: "#a8262b", B: "#6fb6ff", b: "#1d4fa3",
  Y: "#ffd21f", O: "#ff8a3d", w: "#fff6c9",
};
const ROCKET_BODY = [
  ".....K.....", "....KRK....", "...KRRrK...", "...KRRrK...", "..KWWWWLK..", "..KWWWWLK..", "..KWKKKLK..",
  "..KWBBbLK..", "..KWBbbLK..", "..KWKKKLK..", "..KWWWWLK..", "..KWWWWLK..", "..KRRRRrK..", "..KWWWWLK..",
  "..KWWWWLK..", ".KKWWWWLKK.", "KRKWWWWLKrK", "KRKWWWWLKrK", "KRRKKKKKrrK", "KKK.KGK.KKK",
];
const FLAME_A = [...Array(20).fill("..........."), "...YwwwY...", "...OYwYO...", "....OYO....", "....YOY....", ".....O.....", "..........."];
const FLAME_B = [...Array(20).fill("..........."), "...OYwYO...", "..OYYwYYO..", "...YOYOY...", "....OYO....", "....Y.Y....", ".....O....."];
export function Rocket({ className, style }: SP) {
  return (
    <span className={`rocket ${className ?? ""}`} style={style} aria-hidden="true">
      <Sprite map={[...ROCKET_BODY, ...Array(6).fill("...........")]} pal={ROCKET_PAL} className="rocket-layer" />
      <Sprite map={FLAME_A} pal={ROCKET_PAL} className="rocket-layer flame-a" />
      <Sprite map={FLAME_B} pal={ROCKET_PAL} className="rocket-layer flame-b" />
    </span>
  );
}

/* ===================== Trees (procedural canopy of shaded leaf clusters) ===================== */
const LEAF = ["#173d20", "#225a2b", "#2f7a35", "#4a9a3f", "#74bd58", "#a2dc7a"];
function tree(seed: number, W: number, H: number, clusters: [number, number, number][], trunkTop: number) {
  const rnd = prng(seed);
  const px: Px[] = [];
  const fill = new Uint8Array(W * H);
  const put = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < W && y < H) { px.push({ x, y, c }); fill[y * W + x] = 1; } };
  const tx = W / 2;
  // trunk + branches
  for (let y = trunkTop; y < H; y++) {
    const half = 1.6 + (y - trunkTop) / (H - trunkTop) * 1.4 + (y > H - 3 ? 1 : 0);
    for (let x = Math.floor(tx - half); x <= Math.ceil(tx + half); x++) {
      const t = (x - (tx - half)) / (2 * half);
      put(x, y, t < 0.3 ? "#8a5a2b" : t < 0.7 ? "#6b4321" : "#46291a");
    }
  }
  const branches: [number, number, number, number][] = [[tx, trunkTop + 6, tx - 7, trunkTop - 2], [tx, trunkTop + 4, tx + 7, trunkTop - 3]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const [ax, ay, bx, by] of branches) if (dSeg(x + 0.5, y + 0.5, ax, ay, bx, by) < 1.1) put(x, y, "#5e3a1a");
  // canopy
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let best = -1e9, cl: [number, number, number] | null = null;
    for (const c of clusters) { const d = c[2] - Math.hypot(x + 0.5 - c[0], y + 0.5 - c[1]); if (d > best) { best = d; cl = c; } }
    if (!cl || best < 0) continue;
    // leafy, broken silhouette
    if (best < 1.6 && hash2(x >> 1, y >> 1, seed) > 0.55) continue;
    const nx = (x + 0.5 - cl[0]) / cl[2], ny = (y + 0.5 - cl[1]) / cl[2];
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const sh = -0.55 * nx - 0.6 * ny + 0.58 * nz;
    const leaf = (hash2(x >> 1, y >> 1, seed + 7) - 0.5) * 1.4;
    let lv = Math.floor((0.2 + 0.8 * Math.max(0, sh)) * 5.2 + leaf + (bayer(x, y) - 0.5) * 0.8);
    if (best < 1) lv -= 1; // cluster rims read as separate clumps
    put(x, y, LEAF[Math.max(0, Math.min(5, lv))]);
  }
  void rnd;
  px.push(...outline(W, H, (x, y) => x >= 0 && y >= 0 && x < W && y < H && fill[y * W + x] === 1, "#10301a"));
  return { W, H, px };
}
const TREES = [
  tree(3, 46, 56, [[23, 17, 11], [13, 24, 8.5], [33, 24, 8.5], [23, 28, 9], [16, 13, 6.5], [30, 13, 6.5]], 30),
  tree(9, 38, 50, [[19, 15, 9], [11, 21, 7], [27, 21, 7], [19, 24, 8], [19, 8, 6]], 27),
  tree(17, 52, 58, [[26, 18, 12], [14, 25, 9], [38, 25, 9], [26, 30, 10], [18, 12, 7], [34, 12, 7], [26, 8, 6]], 33),
];
export const Tree = ({ v = 0, ...p }: { v?: number } & SP) => {
  const t = TREES[v % TREES.length];
  return <Pix w={t.W} h={t.H} px={t.px} {...p} />;
};

/* ===================== Pine & bush ===================== */
const PINE = (() => {
  const W = 26, H = 50;
  const px: Px[] = [];
  const fill = new Uint8Array(W * H);
  const put = (x: number, y: number, c: string) => { px.push({ x, y, c }); fill[y * W + x] = 1; };
  const tiers = [[4, 12, 6], [10, 20, 9], [17, 29, 11.5], [25, 39, 13]]; // [top, bottom, halfWidthAtBottom]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - W / 2;
    if (y >= 38 && Math.abs(dx) < 1.8) { put(x, y, dx < 0 ? "#7b4f27" : "#4d2f17"); continue; }
    for (const [t, b, hw] of tiers) {
      if (y < t || y > b) continue;
      const w = ((y - t) / (b - t)) * hw;
      if (Math.abs(dx) <= w + (hash2(x, y, 5) > 0.7 ? 0.6 : 0)) {
        const sh = -dx / (w + 1) * 0.6 + 0.4 - (y - t) / (b - t) * 0.35;
        const lv = Math.floor((sh + 0.6) * 2.6 + (bayer(x, y) - 0.5) * 0.9);
        put(x, y, ["#0f2f1a", "#174528", "#215f33", "#2f7a3f", "#4f9a52"][Math.max(0, Math.min(4, lv))]);
        break;
      }
    }
  }
  px.push(...outline(W, H, (x, y) => x >= 0 && y >= 0 && x < W && y < H && fill[y * W + x] === 1, "#0b2414"));
  return { W, H, px };
})();
export const Pine = (p: SP) => <Pix w={PINE.W} h={PINE.H} px={PINE.px} {...p} />;

const BUSH = tree(29, 24, 14, [[7, 8, 6], [14, 6, 6.5], [19, 9, 5]], 99);
export const Bush = (p: SP) => <Pix w={BUSH.W} h={BUSH.H} px={BUSH.px} {...p} />;

/* ===================== People (2-frame walkers) ===================== */
const PERSON_TOP = [
  "......KKKK......",
  ".....KHHHHK.....",
  "....KHHHHHHK....",
  "....KHHHHSSK....",
  "....KHHSSKSK....",
  "....KhSSSSSSK...",
  ".....KsSSSSK....",
  "......KSSK......",
  ".....KTTTTK.....",
  "....KTTTTTTK....",
  "....KTtTTTTTK...",
  "....KTtKTTTTK...",
  "....KTtKTTTTK...",
  "....KTtKTTTTK...",
  "....KTKSKTTTK...",
  "....KTTTTTTTK...",
  "....KPPPPPPPK...",
  "....KPPpPPPPK...",
];
const PERSON_UP = [
  ...PERSON_TOP,
  "...KPPpKKPPPK...",
  "...KPPK..KPPK...",
  "..KPPK....KPPK..",
  "..KPpK....KPpK..",
  ".KPPK......KPPK.",
  ".KBBK......KBBK.",
  "KBBBBK....KBBBBK",
  "KKKKKK....KKKKKK",
];
const PERSON_MID = [
  ...PERSON_TOP,
  "....KPPpPPPPK...",
  ".....KPPPPPK....",
  ".....KPpPPK.....",
  ".....KPpPPK.....",
  ".....KPPPPK.....",
  ".....KBBBBK.....",
  ".....KBBBBBK....",
  ".....KKKKKKK....",
];
const PEOPLE: Palette[] = [
  { K: "#1c1626", H: "#2b1d14", h: "#4a3322", S: "#e8b48a", s: "#c98f66", T: "#1a7fe8", t: "#0d63c9", P: "#2a2f3a", p: "#1b1f2a", B: "#f1efe8" },
  { K: "#1c1626", H: "#d9a441", h: "#b5832b", S: "#f3cfae", s: "#d9a882", T: "#f97316", t: "#c75a0f", P: "#3b4a6b", p: "#2a3652", B: "#2a2f3a" },
  { K: "#140f18", H: "#121014", h: "#2a2530", S: "#8d5a3b", s: "#6e432b", T: "#5aa846", t: "#3f8f34", P: "#c9c0b0", p: "#a39883", B: "#2a2f3a" },
  { K: "#1c1626", H: "#5c2e1a", h: "#7a4128", S: "#c68b62", s: "#a56e4b", T: "#f1efe8", t: "#c9c0b0", P: "#1a3a6b", p: "#122b52", B: "#e5484d" },
];
/** The walker, seated in a paraglider harness: same head and colours, legs forward. */
export function hangingPerson(v = 0): { map: string[]; pal: Palette } {
  const seated = [
    ...PERSON_TOP.slice(0, 13),
    "....KTTTTTTK....",
    "....KPPPPPPPPK..",
    "....KPpPPPPPPPK.",
    "....KKKKKKKKPPK.",
    "...........KPPK.",
    "...........KBBK.",
    "...........KBBBK",
    "...........KKKKK",
  ];
  return { map: seated, pal: PEOPLE[v % PEOPLE.length] };
}
export function Person({ v = 0, className, style }: { v?: number } & SP) {
  const pal = PEOPLE[v % PEOPLE.length];
  return (
    <span className={`person-walk ${className ?? ""}`} style={style} aria-hidden="true">
      <Sprite map={PERSON_UP} pal={pal} className="pw-f f1" />
      <Sprite map={PERSON_MID} pal={pal} className="pw-f f2" />
    </span>
  );
}

/* ===================== Birds (2-frame flap) ===================== */
const BIRD_PAL: Palette = { K: "#1b2433", k: "#3a4658" };
const BIRD_UP = ["KK.......KK", ".KK.....KK.", "..kK...Kk..", "...KK.KK...", "....KKK....", "..........."];
const BIRD_DN = ["...........", "....KKK....", "..KKk.kKK..", ".KK.....KK.", "KK.......KK", "..........."];
export function Bird({ className, style }: SP) {
  return (
    <span className={`bird ${className ?? ""}`} style={style} aria-hidden="true">
      <Sprite map={BIRD_UP} pal={BIRD_PAL} className="bird-f f1" />
      <Sprite map={BIRD_DN} pal={BIRD_PAL} className="bird-f f2" />
    </span>
  );
}

/* ===================== Pixel icons (single colour) ===================== */
const ICONS: Record<string, string[]> = {
  gift: ["..##...##..", ".#..#.#..#.", "..##.#.##..", "###########", "#####.#####", "###########", ".####.####.", ".####.####.", ".####.####.", ".####.####.", ".#########."],
  coins: ["..#####....", ".#######...", ".##...##...", ".#######...", "..#####....", "...#####...", "..#######..", "..##...##..", "..#######..", "...#####...", "..........."],
  // Discord mark (controller face), for support tickets
  discord: ["...##.....##...", "..###########..", ".#############.", ".#############.", "###..#####..###", "##....###....##", "##....###....##", "###..#####..###", "###############", ".####.....####.", "..##.......##.."],
  ai: ["...#.#.#.#...", "..#########..", "###.......###", "..#..###..#..", "###.#...#.###", "..#.#####.#..", "###.#...#.###", "..#.#...#.#..", "###.......###", "..#########..", "...#.#.#.#..."],
  web3: ["......#......", "....##.##....", "..##.....##..", "##.........##", "#.##.....##.#", "#...##.##...#", "#.....#.....#", "#.....#.....#", "#.....#.....#", "##....#....##", "..##..#..##..", "....#####....", "......#......"],
  shield: [".###########.", ".#.........#.", ".#.........#.", ".#.......#.#.", ".#......#..#.", ".#.#...#...#.", ".#..#.#....#.", "..#..#....#..", "..#.......#..", "...#.....#...", "....#...#....", ".....#.#.....", "......#......"],
  calendar: ["..##.....##..", "#############", "#############", "#...........#", "#.##.##.##..#", "#.##.##.##..#", "#...........#", "#.##.##.##..#", "#.##.##.##..#", "#...........#", "#############"],
  pin: ["....#####....", "...##...##...", "..##.....##..", "..#..###..#..", "..#..###..#..", "..##.....##..", "...##...##...", "....##.##....", ".....###.....", "......#......", ".............", "..#########.."],
  team: ["...###.......", "..#####..###.", "..#####.#####", "...###..#####", ".........###.", ".#######.###.", "#########.###", "#########.###", "#########.###"],
  globe: ["....#####....", "..##..#..##..", ".#...#.#...#.", ".#...#.#...#.", "#############", "#....#.#....#", "#....#.#....#", "#############", ".#...#.#...#.", ".#...#.#...#.", "..##..#..##..", "....#####...."],
  trophy: ["..#########..", "###.......###", "#.#.......#.#", "#.#.......#.#", ".##.......##.", "..#.......#..", "...#.....#...", "....##.##....", "......#......", "......#......", "....#####....", "...#######..."],
  book: [".####...####.", "#....#.#....#", "#.##.#.#.##.#", "#....#.#....#", "#.##.#.#.##.#", "#....#.#....#", "#.##.#.#.##.#", "#....#.#....#", ".####.#.####.", "......#......"],
  bell: ["......#......", "....#####....", "...#.....#...", "..#.......#..", "..#.......#..", "..#.......#..", ".#.........#.", "#############", ".....###....."],
  gear: [".....###.....", "..#..#.#..#..", ".###.....###.", "..#..###..#..", "##..#...#..##", "#...#...#...#", "##..#...#..##", "..#..###..#..", ".###.....###.", "..#..#.#..#..", ".....###....."],
  cert: ["..#########..", ".#.........#.", ".#..#####..#.", ".#.........#.", ".#..###....#.", ".#.........#.", "..####.####..", ".....#.#.....", "....#...#....", "...#.#.#.#..."],
  logout: ["#######......", "#.....#......", "#.....#...#..", "#.....#....#.", "#...#########", "#.....#....#.", "#.....#...#..", "#.....#......", "#######......"],
  user: ["....#####....", "...#.....#...", "...#.....#...", "...#.....#...", "....#####....", ".............", "..#########..", ".#.........#.", "#...........#", "#############"],
  upload: ["......#......", ".....###.....", "....#.#.#....", "......#......", "......#......", "......#......", "#.....#.....#", "#...........#", "#############"],
  grid: ["#####...#####", "#...#...#...#", "#...#...#...#", "#####...#####", ".............", "#####...#####", "#...#...#...#", "#...#...#...#", "#####...#####"],
  bulb: ["....#####....", "...#.....#...", "..#.......#..", "..#.......#..", "..#.......#..", "...#.....#...", "....#...#....", "....#####....", "....#####....", ".....###....."],
  folder: ["#####........", "#....#######.", "#...........#", "#...........#", "#...........#", "#...........#", "#############"],
  check: ["............#", "...........#.", "..........#..", "#........#...", ".#......#....", "..#....#.....", "...#..#......", "....##......."],
  menu: ["#############", ".............", ".............", "#############", ".............", ".............", "#############"],
  build: ["........#....", "........#....", "...#...#..#..", "..#....#...#.", ".#....#.....#", "..#...#....#.", "...#.#....#..", ".....#.......", "....#........"],
};
export function PixelIcon({ name, className }: { name: string; className?: string }) {
  return <Sprite map={ICONS[name]} pal={{ "#": "currentColor" }} className={className} />;
}

/* ===================== Ground: layered, dithered pixel hills ===================== */
const HILLS = (() => {
  const W = 240, H = 56;
  const rnd = prng(321);
  const layers = [
    { base: 26, amp: 8, f: [0.035, 0.09], ph: 1.3, c: ["#cfe6d2", "#b7d9bd", "#a7cfae"] },
    { base: 34, amp: 7, f: [0.05, 0.13], ph: 4.1, c: ["#9fd88a", "#86c873", "#74b862"] },
    { base: 44, amp: 4, f: [0.07, 0.19], ph: 2.2, c: ["#7cc95e", "#5fae48", "#4b973b"] },
  ];
  const out: { x: number; y: number; h: number; c: string }[] = [];
  layers.forEach((l) => {
    for (let x = 0; x < W; x++) {
      const top = Math.round(l.base - l.amp * (0.6 * Math.sin(x * l.f[0] + l.ph) + 0.4 * Math.sin(x * l.f[1] + l.ph * 2)));
      out.push({ x, y: top, h: H - top, c: l.c[1] });
      out.push({ x, y: top, h: 1, c: l.c[0] });
      for (let y = top + 2; y < H; y += 1) if (rnd() > 0.9) out.push({ x, y, h: 1, c: rnd() > 0.5 ? l.c[2] : l.c[0] });
    }
  });
  return { W, H, out };
})();
export function Hills({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${HILLS.W} ${HILLS.H}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
      {pathsByColor(HILLS.out.map((r) => ({ x: r.x, y: r.y, w: 1.02, h: r.h, c: r.c }))).map((g) => <path key={g.c} d={g.d} fill={g.c} />)}
    </svg>
  );
}

/* ===================== Black hole ===================== */
const BLACKHOLE: Px[] = (() => {
  const W = 56, H = 30, cx = 28, cy = 15, hole = 7;
  const rnd = prng(7);
  const out: Px[] = [];
  const diskCol = (r: number) => (r < 10.5 ? "#fff6dc" : r < 13 ? "#ffd36b" : r < 17 ? "#e0628c" : r < 21 ? "#9a3b74" : "#4b2252");
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const rh = Math.hypot(dx, dy);
    const rd = Math.hypot(dx, dy * 3.1);
    const inDisk = rd > 8.5 && rd < 25 && rnd() > (rd > 21 ? 0.35 : 0.02);
    if (inDisk && (dy > 0 || rh > hole + 0.4)) { out.push({ x, y, c: diskCol(rd) }); continue; }
    if (rh <= hole) { out.push({ x, y, c: rh > hole - 1 ? "#fff1c9" : "#08050c" }); continue; }
    if (dy < 0 && rh > hole && rh < hole + 2.6) out.push({ x, y, c: rh < hole + 1.3 ? "#ffd36b" : "#e0628c" });
  }
  return out;
})();
export const BlackHole = (p: SP) => <Pix w={56} h={30} px={BLACKHOLE} {...p} />;

/* ===================== Card FX: pixel star tile + meteor streak (CSS-animated) ===================== */
const STAR_TILE = (() => {
  const rnd = prng(77);
  const r: string[] = [];
  const put = (x: number, y: number, c: string, o = 1) => r.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}" opacity="${o}"/>`);
  for (let i = 0; i < 18; i++) put(Math.floor(rnd() * 64), Math.floor(rnd() * 64), rnd() > 0.8 ? "#ffd21f" : "#ffffff", 0.35 + rnd() * 0.5);
  for (let i = 0; i < 3; i++) {
    const x = 4 + Math.floor(rnd() * 56), y = 4 + Math.floor(rnd() * 56), c = ["#ffffff", "#8fb8ff", "#ffe9b0"][i];
    put(x, y, c); put(x - 1, y, c, 0.6); put(x + 1, y, c, 0.6); put(x, y - 1, c, 0.6); put(x, y + 1, c, 0.6);
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="128" height="128" shape-rendering="crispEdges">${r.join("")}</svg>`)}")`;
})();
const METEOR_IMG = (() => {
  const r: string[] = [];
  const cols = ["#ffffff", "#fff4cf", "#ffe08a", "#ffc061", "#ff9a45", "#e8662f", "#a8402a"];
  for (let i = 0; i < 18; i++) {
    const x = 2 + i, y = 8 - Math.floor(i * 0.42);
    r.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${cols[Math.min(6, Math.floor(i / 2.6))]}" opacity="${(1 - i / 18).toFixed(2)}"/>`);
  }
  r.push(`<rect x="1" y="8" width="2" height="2" fill="#ffffff"/>`);
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 11" width="88" height="44" shape-rendering="crispEdges">${r.join("")}</svg>`)}")`;
})();
export function CardFx() {
  return (
    <span className="card-fx" aria-hidden="true">
      <span className="fx-stars" style={{ backgroundImage: STAR_TILE }} />
      <span className="fx-meteor" style={{ backgroundImage: METEOR_IMG }} />
    </span>
  );
}

/* ===================== Pixel portraits (1-bit line art, male / female) ===================== */
const PORTRAIT_M = [
  "........KKKKKKKK........",
  "......KKKKKKKKKKKK......",
  ".....KKKKKKKKKKKKKK.....",
  "....KKKKKKKKKKKKKKKK....",
  "....KKKKK.....KKKKKK....",
  "....KKK..........KKK....",
  "...KKK............KK....",
  "...KK..KKKK..KKKK..K....",
  "..KKK..............K....",
  "..K.K...KK....KK...K....",
  "..K.K..............K....",
  "..KKK.......K......K....",
  "...KK.......KK.....K....",
  "....K..............K....",
  "....K.....KKKKK....K....",
  "....KK............KK....",
  ".....KK..........KK.....",
  "......KKK......KKK......",
  ".......K.KKKKKK.K.......",
  ".......K........K.......",
  "....KKKK........KKKK....",
  "..KKK..KK......KK..KKK..",
  ".KK......KK..KK......KK.",
  "KK.........KK.........KK",
];
const PORTRAIT_F = [
  ".........KKKKKK.........",
  ".......KKKKKKKKKK.......",
  "......KKKKKKKKKKKK......",
  ".....KKKKKKKKKKKKKK.....",
  "....KKKKKKKKKKKKKKKK....",
  "....KKKKKKKK....KKKK....",
  "...KKKKK.........KKKK...",
  "...KKKK..........KKKK...",
  "...KKK..K......K..KKK...",
  "...KKK..KK....KK..KKK...",
  "...KKK............KKK...",
  "...KKK......K.....KKK...",
  "...KKK.....KK.....KKK...",
  "...KKKK..........KKKK...",
  "....KKK...KKKK...KKK....",
  ".....KKKK......KKKK.....",
  "..KKKKK..K....K..KKKKK..",
  "..KKKKK..K....K..KKKKK..",
  "...KKKK..K....K..KKKK...",
  "..KKK...KK....KK...KKK..",
  "....KKKK.KK..KK.KKKK....",
  "..KKK.....KKKK.....KKK..",
  ".KK..................KK.",
  "KK....................KK",
];
/** Marks '.' cells enclosed by the outline as "inside" (paper), the rest transparent. */
function fillInside(map: string[]) {
  const H = map.length, W = map[0].length;
  const out = new Set<number>();
  const stack: number[] = [];
  for (let x = 0; x < W; x++) { stack.push(x, (H - 1) * W + x); }
  for (let y = 0; y < H; y++) { stack.push(y * W, y * W + W - 1); }
  while (stack.length) {
    const i = stack.pop()!;
    if (out.has(i)) continue;
    const x = i % W, y = Math.floor(i / W);
    if (map[y][x] !== ".") continue;
    // the bottom row is open (shoulders run off the card)
    out.add(i);
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - W);
    if (y < H - 1 && y + 1 < H - 1) stack.push(i + W);
  }
  return map.map((row, y) => [...row].map((c, x) => (c === "K" ? "K" : out.has(y * W + x) ? "." : "W")).join(""));
}
const PORTRAITS = [fillInside(PORTRAIT_M), fillInside(PORTRAIT_F)];
export function Portrait({ v = 0, ink = "#0b0b0f", paper = "#f4f1ea", className, style }: { v?: number; ink?: string; paper?: string } & SP) {
  return <Sprite map={PORTRAITS[v % 2]} pal={{ K: ink, W: paper }} className={className} style={style} />;
}

/* ===================== Cyclist (procedural, 2 frames: pedals + spokes) ===================== */
function cyclist(frame: 0 | 1, pal: { shirt: string; pants: string; skin: string; helmet: string; bike: string }) {
  const W = 28, H = 23;
  const px: Px[] = [];
  const fill = new Uint8Array(W * H);
  const put = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < W && y < H) { px.push({ x, y, c }); fill[y * W + x] = 1; } };
  const line = (ax: number, ay: number, bx: number, by: number, w: number, c: string) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dSeg(x + 0.5, y + 0.5, ax, ay, bx, by) < w) put(x, y, c);
  };
  // wheels
  for (const [cx, cy] of [[6.5, 17.5], [21.5, 17.5]]) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
      if (d > 3.7 && d < 4.9) put(x, y, "#1c1626");
      else if (d <= 3.7) {
        const spoke = frame === 0 ? Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6 : Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.7;
        if (spoke) put(x, y, "#9aa3b2");
      }
    }
    put(Math.floor(cx), Math.floor(cy), "#dfe2e6");
  }
  // frame
  const crank: [number, number] = [13.5, 17.5], seat: [number, number] = [11, 11], head: [number, number] = [19.5, 11];
  line(6.5, 17.5, crank[0], crank[1], 0.7, pal.bike);
  line(crank[0], crank[1], seat[0], seat[1], 0.7, pal.bike);
  line(seat[0], seat[1], head[0], head[1], 0.7, pal.bike);
  line(crank[0], crank[1], head[0], head[1], 0.7, pal.bike);
  line(head[0], head[1], 21.5, 17.5, 0.7, pal.bike);
  line(9.5, 10, 12.5, 10, 0.6, "#1c1626"); // saddle
  line(19.5, 11, 20.5, 8.5, 0.6, "#1c1626"); // stem + bar
  // pedals / legs
  const pa: [number, number] = frame === 0 ? [15.5, 19] : [12, 15.5];
  const pb: [number, number] = frame === 0 ? [12, 15.5] : [15.5, 19];
  const hip: [number, number] = [11.5, 8.5];
  const knee = (p: [number, number]): [number, number] => [(hip[0] + p[0]) / 2 + 2.2, (hip[1] + p[1]) / 2 - 1.4];
  const kb = knee(pb), ka = knee(pa);
  line(hip[0], hip[1], kb[0], kb[1], 1.1, pal.pants); line(kb[0], kb[1], pb[0], pb[1], 0.9, pal.pants);
  line(crank[0], crank[1], pa[0], pa[1], 0.5, "#4a5160"); line(crank[0], crank[1], pb[0], pb[1], 0.5, "#4a5160");
  // torso, arm, head
  line(hip[0], hip[1], 15.5, 3.8, 1.5, pal.shirt);
  line(15.5, 4.2, 20, 8.3, 0.8, pal.skin);
  line(hip[0], hip[1], ka[0], ka[1], 1.2, pal.pants); line(ka[0], ka[1], pa[0], pa[1], 1, pal.pants);
  put(Math.floor(pa[0]), Math.floor(pa[1]), "#1c1626");
  for (let y = 0; y < 5; y++) for (let x = 14; x < 21; x++) {
    const d = Math.hypot(x + 0.5 - 17, y + 0.5 - 2.2);
    if (d < 2.3) put(x, y, y < 2 ? pal.helmet : pal.skin);
  }
  put(18, 2, "#1c1626");
  px.push(...outline(W, H, (x, y) => x >= 0 && y >= 0 && x < W && y < H && fill[y * W + x] === 1, "#1c1626"));
  return { W, H, px };
}
const CYCLE_PALS = [
  { shirt: "#f97316", pants: "#2a2f3a", skin: "#e8b48a", helmet: "#1a7fe8", bike: "#e5484d" },
  { shirt: "#5aa846", pants: "#1a3a6b", skin: "#8d5a3b", helmet: "#f5b700", bike: "#1a7fe8" },
];
const CYCLISTS = CYCLE_PALS.map((p) => [cyclist(0, p), cyclist(1, p)]);
export function Cyclist({ v = 0, className, style }: { v?: number } & SP) {
  const [a, b] = CYCLISTS[v % CYCLISTS.length];
  return (
    <span className={`cyclist ${className ?? ""}`} style={style} aria-hidden="true">
      <Pix w={a.W} h={a.H} px={a.px} className="cy-f f1" />
      <Pix w={b.W} h={b.H} px={b.px} className="cy-f f2" />
    </span>
  );
}

/* ===================== Mystery silhouette (placeholder crew) ===================== */
const SIL_F = [
  ".........HHHHHH.........",
  ".......HHHHHHHHHH.......",
  "......HHHHHHHHHHHH......",
  ".....HHHHHHHHHHHHHH.....",
  "....HHHHHHHHHHHHHHHH....",
  "....HHHHHHHHHHHHHHHH....",
  "...HHHHHHHHHKKKKHHHHH...",
  "...HHHHHHHKKKKKKKHHHH...",
  "...HHHHKKKKKKKKKKHHHH...",
  "...HHHHKKKKKKKKKKHHHH...",
  "...HHHHKKKKKKKKKKHHHH...",
  "...HHHHKKKKKKKKKKHHHH...",
  "...HHHHKKKKKKKKKKHHHH...",
  "...HHHHKKKKKKKKKKHHHH...",
  "...HHHHHKKKKKKKKHHHHH...",
  "...HHHHHKKKKKKKHHHHHH...",
  "...HHHHHHKKKKKKHHHHHH...",
  "..HHHHHHHKKKKKKHHHHHHH..",
  "...HHHHHHKKKKKKHHHHHH...",
  ".KKKKKKKKKKKKKKKKKKKKKK.",
  "KKKKKKKKKKKKKKKKKKKKKKKK",
  "KKKKKKKKKKKKKKKKKKKKKKKK",
  "KKKKKKKKKKKKKKKKKKKKKKKK",
  "KKKKKKKKKKKKKKKKKKKKKKKK",
];
const QMARK = [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."];
export function Silhouette({ v = 0, className, style }: { v?: number } & SP) {
  // solid silhouette: fill every row from its first to its last outline pixel, then a white "?" over the face
  const map = v % 2 === 0
    ? PORTRAIT_M.map((row) => {
        const l = row.indexOf("K"), r = row.lastIndexOf("K");
        return l < 0 ? row : row.slice(0, l) + "K".repeat(r - l + 1) + row.slice(r + 1);
      })
    : SIL_F;
  const q = map.map((r) => r.split(""));
  const ox = v % 2 === 0 ? 9 : 10, oy = 8;
  QMARK.forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") q[oy + y][ox + x] = "Q"; }));
  return <Sprite map={q.map((r) => r.join(""))} pal={{ K: "#22304f", H: "#41557f", Q: "#ffffff" }} className={className} style={style} />;
}

/* ===================== Envelope (newsletter) ===================== */
const ENVELOPE = [
  "KKKKKKKKKKKKKKKK",
  "KLKWWWWWWWWWWKLK",
  "KWWKWWWWWWWWKWWK",
  "KWWWKWWWWWWKWWWK",
  "KWWWWKKWWKKWWWWK",
  "KWWWWWWKKWWWWRRK",
  "KWWWWWWWWWWWWRRK",
  "KLWWWWWWWWWWWWLK",
  "KLLLLLLLLLLLLLLK",
  "KKKKKKKKKKKKKKKK",
];
export const Envelope = (p: SP) => <Sprite map={ENVELOPE} pal={{ K: "#1b2838", W: "#ffffff", L: "#dbe4f0", R: "#f97316" }} {...p} />;

/** Portrait pixel map ("K" ink, "W" paper, "." transparent) for canvas drawing. */
export const portraitMap = (v: number) => PORTRAITS[v % 2];

/* ===================== Raw sprite data for canvas renderers (stickers) ===================== */
export const ASTRO_DATA = ASTRONAUT;
export const ROCKET_DATA = { map: [...ROCKET_BODY, ...FLAME_A.slice(20)], pal: ROCKET_PAL };

export const SAT_DATA = SATELLITE;

export const iconMap = (name: string) => ICONS[name];

/* ===================== Mail (dashboard inbox) ===================== */
const MAIL = [
  ".KKKKKKKKKKKKKKKKKK.",
  "KGWWWWWWWWWWWWWWWLGK",
  "KWGWWWWWWWWWWWWWLGLK",
  "KWWGWWWWWWWWWWWWGLLK",
  "KWWWGGWWWWWWWWGGLLLK",
  "KWWWWWGWWWWWWGWLLLLK",
  "KWWWWWWGWWWWGWLLLLLK",
  "KWWWWWGWGGGGWGLLLLLK",
  "KWWWWGWWWWWWWLGLLLLK",
  "KWWGGWWWWWWWLLLGGLLK",
  "KWGWWWWWWWLLLLLLLGLK",
  "KGWWWWWWWWLLLLLLLLGK",
  ".KKKKKKKKKKKKKKKKKK.",
];
export const MailIcon = (p: SP & { outline?: string }) => <Sprite map={MAIL} pal={{ K: p.outline ?? "#05060a", W: "#ffffff", L: "#e4e7ec", G: "#a3a8b3" }} className={p.className} style={p.style} />;

/* ===================== Aircraft (sky layers) ===================== */
const PLANE = [
  "KKK.......................",
  "KBBK......................",
  "KBBBK.....................",
  "KWWWWKKKKKKKKKKKKKKKKKK...",
  "KWWWWWWWWWWWWWWWWWWWWWWKK.",
  ".KWWWGWGWGWGWGWGWGWGWWWGGK",
  "..KBBBBBBBBBBBBBBBBBBBBBK.",
  "...KKKKKKKLWWWWLKKKKKKKK..",
  "..........KLLLLK..........",
  "...........KKKK...........",
];
const HELI_A = [
  ".KKKKKKKKKKKKKKKKKKKK.",
  "...........K..........",
  ".........KKKKKKK......",
  "K.......KRRRRRGGGK....",
  "KK...KKKRRRRRRGGGGK...",
  "KRKKKRRRRRRRRRRRRRRK..",
  ".KK..KRRRRRRRRRRRRRK..",
  ".......KKKKKKKKKKKK...",
  "........K.......K.....",
  "......KKKKKKKKKKKKKK..",
];
const HELI_B = [
  "........KKKKKKK.......",
  "...........K..........",
  ".........KKKKKKK......",
  "K.......KRRRRRGGGK....",
  "KK...KKKRRRRRRGGGGK...",
  "KRKKKRRRRRRRRRRRRRRK..",
  ".KK..KRRRRRRRRRRRRRK..",
  ".......KKKKKKKKKKKK...",
  "........K.......K.....",
  "......KKKKKKKKKKKKKK..",
];
const AIR_PAL = { K: "#1c2433", W: "#ffffff", B: "#1a7fe8", G: "#3a4a63", L: "#c9d3e0", R: "#e5484d" };
export const Plane = (p: SP) => <Sprite map={PLANE} pal={AIR_PAL} {...p} />;
export function Helicopter({ className, style }: SP) {
  return (
    <span className={`heli ${className ?? ""}`} style={style} aria-hidden="true">
      <Sprite map={HELI_A} pal={AIR_PAL} className="heli-f f1" />
      <Sprite map={HELI_B} pal={AIR_PAL} className="heli-f f2" />
    </span>
  );
}
