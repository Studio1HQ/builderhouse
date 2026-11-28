// Printable pixel sticker sheet + individual stickers (transparent PNGs).
import { logoRects } from "@/components/PixelLogo";
import { ASTRO_DATA, ROCKET_DATA } from "@/components/Sprites";
import { at, dieCut, draw, fromMap, fromPx, grid, set, sphere, type Grid } from "@/lib/pixelgrid";
import { pixelText, studio1Mark } from "@/lib/brand";

export const STICKERS = [
  { id: "logo", title: "Builder House 2027", note: "The logo, die-cut" },
  { id: "studio1", title: "Studio1", note: "The crew behind the house" },
  { id: "tokens", title: "Tokens khatam", note: "When the credits run dry" },
  { id: "astro", title: "Crew member", note: "Our astronaut" },
  { id: "shipit", title: "Ship it!", note: "The only rule" },
  { id: "rocket", title: "Liftoff", note: "Straight to orbit" },
  { id: "planet", title: "Planet blush", note: "Shy little ringed planet" },
  { id: "earth", title: "Home base", note: "Pixel Earth" },
  { id: "laptop", title: "Works on my machine", note: "The classic" },
] as const;
export type StickerId = (typeof STICKERS)[number]["id"];
const PLATES: StickerId[] = ["logo", "studio1", "tokens", "shipit"];

const loadImg = (src: string) => new Promise<HTMLImageElement | null>((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const fam = () => getComputedStyle(document.body).fontFamily || "sans-serif";

const LAPTOP = [
  "..KKKKKKKKKKKKK...",
  "..KDDDDDDDDDDDK...",
  "..KDGGGDDDDDDDK...",
  "..KDDDGGGGDDDDK...",
  "..KDGGDDDDDDDDK...",
  "..KDDDGGGGGDDDK...",
  "..KDDDDDDDDDDDK...",
  "..KKKKKKKKKKKKK...",
  "KLLLLLLLLLLLLLLLLK",
  "KKKKKKKKKKKKKKKKKK",
];

/** Rounded rectangle plate with clipped corners. */
function plate(W: number, H: number, color: string): Grid {
  const g = grid(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const corner = (x < 2 || x >= W - 2) && (y < 2 || y >= H - 2) && !((x === 1 || x === W - 2) && (y === 1 || y === H - 2));
    if (!corner) set(g, x, y, color);
  }
  return g;
}
function stamp(dst: Grid, src: Grid, ox: number, oy: number) {
  for (let y = 0; y < src.H; y++) for (let x = 0; x < src.W; x++) { const c = src.cells[y * src.W + x]; if (c) set(dst, ox + x, oy + y, c); }
}
function logoGrid(): Grid {
  const L = logoRects("stacked");
  const pad = 4, g = plate(L.W + pad * 2, L.H + pad * 2, "#0b0b10");
  L.rects.forEach((r) => { for (let i = 0; i < r.w; i++) set(g, r.x + i + pad, r.y + pad, "#ffffff"); });
  return g;
}
async function studio1Grid(): Promise<Grid> {
  const mark = await studio1Mark(20, "#f97316", "#e8650c");
  const text = pixelText("STUDIO1", "#ffffff");
  const W = Math.max(mark.W, text.W) + 10, H = mark.H + text.H + 13;
  const g = plate(W, H, "#0b0b10");
  stamp(g, mark, Math.floor((W - mark.W) / 2), 4);
  stamp(g, text, Math.floor((W - text.W) / 2), mark.H + 8);
  return g;
}
function tokensGrid(): Grid {
  const t1 = pixelText("TOKENS", "#1b1430"), t2 = pixelText("KHATAM", "#1b1430");
  const bw = 12, W = bw + 6 + Math.max(t1.W, t2.W) + 5, H = t1.H + t2.H + 11;
  const g = plate(W, H, "#ffd21f");
  // empty battery
  const by = Math.floor(H / 2) - 4;
  for (let x = 3; x < 3 + bw - 1; x++) { set(g, x, by, "#1b1430"); set(g, x, by + 8, "#1b1430"); }
  for (let y = by; y <= by + 8; y++) { set(g, 3, y, "#1b1430"); set(g, 3 + bw - 2, y, "#1b1430"); }
  for (let y = by + 3; y <= by + 5; y++) set(g, 3 + bw - 1, y, "#1b1430");
  for (let y = by + 2; y <= by + 6; y++) set(g, 5, y, "#e5484d");
  stamp(g, t1, bw + 6, 4);
  stamp(g, t2, bw + 6, t1.H + 7);
  return g;
}
function shipGrid(): Grid {
  const t = pixelText("SHIP IT!", "#7be05a");
  const g = plate(t.W + 10, t.H + 8, "#0b0b10");
  stamp(g, t, 5, 4);
  return g;
}
function earthGrid(): Grid {
  return sphere(10, (nx, ny, lv) => {
    const land = Math.sin(nx * 5.2 + 1) + Math.cos(ny * 4.6 - nx * 2) > 0.7;
    const ocean = ["#123e8a", "#1a63c9", "#3a8ff0", "#7cc0ff"], green = ["#1f6630", "#3d9140", "#6dbb4f", "#a2dc7a"];
    return (land ? green : ocean)[lv];
  });
}
function planetGrid(): Grid {
  const body = sphere(9, (nx, ny, lv) => (Math.sin(ny * 6) > 0.3 ? ["#a8327a", "#d9479b", "#ff7ab8", "#ffc2de"] : ["#8a2a66", "#c43c88", "#f06aa8", "#ffb0d3"])[lv]);
  const W = body.W + 12, H = body.H + 4, g = grid(W, H);
  for (let y = 0; y < body.H; y++) for (let x = 0; x < body.W; x++) set(g, x + 6, y + 2, at(body, x, y));
  // ring
  for (let a = 0; a < Math.PI * 2; a += 0.02) {
    const x = Math.round(W / 2 + Math.cos(a) * (W / 2 - 1)), y = Math.round(H / 2 + Math.sin(a) * 3);
    const behind = Math.sin(a) < 0 && Math.abs(x - W / 2) < 9;
    if (!behind) set(g, x, y, Math.sin(a) > 0 ? "#ffd21f" : "#f5b700");
  }
  // face: eyes + blush
  const cx = Math.floor(W / 2), cy = Math.floor(H / 2) + 1;
  [[cx - 3, cy - 1], [cx + 3, cy - 1]].forEach(([x, y]) => set(g, x, y, "#1b1430"));
  set(g, cx - 1, cy + 1, "#1b1430"); set(g, cx, cy + 2, "#1b1430"); set(g, cx + 1, cy + 1, "#1b1430");
  [[cx - 5, cy + 1], [cx + 5, cy + 1]].forEach(([x, y]) => set(g, x, y, "#ff9fcd"));
  return g;
}

async function spriteFor(id: StickerId): Promise<Grid> {
  switch (id) {
    case "logo": return logoGrid();
    case "studio1": return studio1Grid();
    case "astro": return fromPx(ASTRO_DATA.px, ASTRO_DATA.W, ASTRO_DATA.H);
    case "rocket": return fromMap(ROCKET_DATA.map, ROCKET_DATA.pal);
    case "tokens": return tokensGrid();
    case "shipit": return shipGrid();
    case "planet": return planetGrid();
    case "earth": return earthGrid();
    case "laptop": return fromMap(LAPTOP, { K: "#1b1430", D: "#14141c", G: "#7be05a", L: "#c9ced8" });
  }
}

/** One sticker as a transparent PNG canvas. */
export async function drawSticker(id: StickerId, cell = 20) {
  const g = dieCut(await spriteFor(id), PLATES.includes(id) ? 1 : 2);
  const cv = document.createElement("canvas");
  cv.width = g.W * cell; cv.height = g.H * cell;
  draw(cv.getContext("2d")!, g, 0, 0, cell);
  return cv;
}

/** Full A5-style sticker sheet. */
export async function drawSheet() {
  const W = 1240, H = 1754;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  if (document.fonts?.ready) await document.fonts.ready;
  c.fillStyle = "#231541"; c.fillRect(0, 0, W, H);
  // tiny pixel stars on the backing sheet
  let s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${0.15 + rnd() * 0.35})`; c.fillRect(Math.floor(rnd() * W / 6) * 6, Math.floor(rnd() * H / 6) * 6, 6, 6); }

  // header
  const L = logoRects("inline", true), lh = 30, lw = L.W * (lh / L.H);
  c.fillStyle = "#ffffff";
  L.rects.forEach((r) => c.fillRect(Math.round((W - lw) / 2 + r.x * (lh / L.H)), Math.round(70 + r.y * (lh / L.H)), Math.ceil(r.w * (lh / L.H)), Math.ceil(lh / L.H)));
  c.font = `600 22px ${fam()}`; c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,0.6)";
  c.fillText("Sticker sheet · Peel, stick, ship", W / 2, 140);

  // 3×3 layout with slight offsets
  const slots: [number, number, number, number][] = [
    [70, 190, 560, 280], [680, 190, 230, 300], [930, 210, 260, 260],
    [70, 530, 330, 440], [430, 560, 380, 200], [840, 500, 320, 480],
    [70, 1030, 380, 380], [480, 1060, 320, 320], [830, 1050, 340, 340],
  ];
  const order: StickerId[] = ["logo", "studio1", "tokens", "astro", "shipit", "rocket", "planet", "earth", "laptop"];
  for (let i = 0; i < order.length; i++) {
    const g = dieCut(await spriteFor(order[i]), PLATES.includes(order[i]) ? 1 : 2);
    const [sx, sy, sw, sh] = slots[i];
    const cell = Math.max(2, Math.floor(Math.min(sw / g.W, sh / g.H)));
    draw(c, g, sx + (sw - g.W * cell) / 2, sy + (sh - g.H * cell) / 2, cell);
  }
  // sparkles between stickers
  const sparkle = fromMap([".W.", "WYW", ".W."], { W: "#ffffff", Y: "#ffd21f" });
  [[600, 500], [420, 980], [800, 990], [1150, 520], [60, 1450], [620, 1450], [1160, 1460]].forEach(([x, y]) => draw(c, dieCut(sparkle, 1), x, y, 8));

  // footer (pixel)
  const { studio1Lockup } = await import("@/lib/brand");
  draw(c, await studio1Lockup("#ffffff"), 70, H - 110, 4);
  c.font = `500 20px ${fam()}`; c.textAlign = "right"; c.fillStyle = "rgba(255,255,255,0.55)";
  c.fillText("Builder House 2027", W - 70, H - 86);
  return cv;
}
