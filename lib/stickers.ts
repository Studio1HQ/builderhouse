// Printable pixel sticker sheet + individual stickers (transparent PNGs).
import { logoRects } from "@/components/PixelLogo";
import { ASTRO_DATA, ROCKET_DATA } from "@/components/Sprites";
import { dieCut, draw, fromMap, fromPx, grid, set, sphere, type Grid } from "@/lib/pixelgrid";
import { pixelText, studio1Mark } from "@/lib/brand";

export const STICKERS = [
  { id: "logo", title: "Builder House 2027", note: "The logo, die-cut" },
  { id: "studio1", title: "Studio1", note: "Organised by Studio1" },
  { id: "shipit", title: "Ship it", note: "The only rule" },
  { id: "astro", title: "Crew member", note: "Our astronaut" },
  { id: "rocket", title: "Liftoff", note: "Straight to orbit" },
  { id: "earth", title: "Home base", note: "Pixel Earth" },
] as const;
export type StickerId = (typeof STICKERS)[number]["id"];
const PLATES: StickerId[] = ["logo", "studio1", "shipit"];

const fam = () => getComputedStyle(document.body).fontFamily || "sans-serif";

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
function shipGrid(): Grid {
  // black plate, green "SHIP IT" with a thin green keyline inside the edge
  const t = pixelText("SHIP IT", "#7be05a");
  const W = t.W + 14, H = t.H + 12, g = plate(W, H, "#0b0b10");
  for (let x = 3; x < W - 3; x++) { set(g, x, 2, "#2f6b25"); set(g, x, H - 3, "#2f6b25"); }
  for (let y = 3; y < H - 3; y++) { set(g, 2, y, "#2f6b25"); set(g, W - 3, y, "#2f6b25"); }
  stamp(g, t, 7, 6);
  return g;
}
function earthGrid(): Grid {
  return sphere(10, (nx, ny, lv) => {
    const land = Math.sin(nx * 5.2 + 1) + Math.cos(ny * 4.6 - nx * 2) > 0.7;
    const ocean = ["#123e8a", "#1a63c9", "#3a8ff0", "#7cc0ff"], green = ["#1f6630", "#3d9140", "#6dbb4f", "#a2dc7a"];
    return (land ? green : ocean)[lv];
  });
}
async function spriteFor(id: StickerId): Promise<Grid> {
  switch (id) {
    case "logo": return logoGrid();
    case "studio1": return studio1Grid();
    case "astro": return fromPx(ASTRO_DATA.px, ASTRO_DATA.W, ASTRO_DATA.H);
    case "rocket": return fromMap(ROCKET_DATA.map, ROCKET_DATA.pal);
    case "shipit": return shipGrid();
    case "earth": return earthGrid();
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

/** Full A5-style sticker sheet: dark backing, even 2×3 grid, brand header and footer. */
export async function drawSheet() {
  const W = 1240, H = 1754;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  if (document.fonts?.ready) await document.fonts.ready;
  c.fillStyle = "#0b0b10"; c.fillRect(0, 0, W, H);
  // faint pixel stars on the backing sheet
  let s = 5;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.06 + rnd() * 0.16})`; c.fillRect(Math.floor(rnd() * W / 6) * 6, Math.floor(rnd() * H / 6) * 6, 6, 6); }

  // header
  const L = logoRects("inline", true), lh = 30, lw = L.W * (lh / L.H);
  c.fillStyle = "#ffffff";
  L.rects.forEach((r) => c.fillRect(Math.round((W - lw) / 2 + r.x * (lh / L.H)), Math.round(90 + r.y * (lh / L.H)), Math.ceil(r.w * (lh / L.H)), Math.ceil(lh / L.H)));
  c.font = `500 22px ${fam()}`; c.textAlign = "center"; c.fillStyle = "rgba(255,255,255,0.5)";
  c.fillText("Sticker sheet", W / 2, 162);
  c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(90, 210, W - 180, 2);

  // 2 columns × 3 rows, each sticker centred in an equal cell
  const cols = 2, rows = 3, top = 250, bottom = H - 190, left = 90, right = W - 90;
  const cw = (right - left) / cols, ch = (bottom - top) / rows;
  for (let i = 0; i < STICKERS.length; i++) {
    const id = STICKERS[i].id, col = i % cols, row = Math.floor(i / cols);
    const g = dieCut(await spriteFor(id), PLATES.includes(id) ? 1 : 2);
    const box = Math.min(cw, ch) - 110;
    const cell = Math.max(2, Math.floor(Math.min((cw - 90) / g.W, box / g.H)));
    const x = left + col * cw + (cw - g.W * cell) / 2, y = top + row * ch + (ch - 40 - g.H * cell) / 2;
    draw(c, g, Math.round(x), Math.round(y), cell);
    c.font = `500 18px ${fam()}`; c.fillStyle = "rgba(255,255,255,0.45)";
    c.fillText(STICKERS[i].title, left + col * cw + cw / 2, top + row * ch + ch - 22);
  }

  // footer
  c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(90, H - 150, W - 180, 2);
  const { studio1Lockup } = await import("@/lib/brand");
  draw(c, await studio1Lockup("#ffffff"), 90, H - 112, 4);
  c.font = `500 20px ${fam()}`; c.textAlign = "right"; c.fillStyle = "rgba(255,255,255,0.5)";
  c.fillText("Builder House 2027 · Kolkata", W - 90, H - 88);
  return cv;
}
