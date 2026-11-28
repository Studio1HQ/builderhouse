// Canvas renderers for certificates and rank badges (client-side only).
import { logoRects } from "@/components/PixelLogo";
import { ASTRO_DATA } from "@/components/Sprites";
import { draw as drawGrid, sphere, type Grid } from "@/lib/pixelgrid";
import { medalGrid } from "@/lib/medals";

export type CertKind = "participation" | "finalist" | "top10" | "winner";
export type BadgeKind = "participant" | "finalist" | "top10" | "winner";

export const CERTS: { kind: CertKind; title: string; line: string; unlock: string; accent: string }[] = [
  { kind: "participation", title: "Participation", line: "In recognition of building and shipping a project during Builder House 2027, a two-stage hackathon hosted by Studio1.", unlock: "After Round 1", accent: "#1a7fe8" },
  { kind: "finalist", title: "Top 30 Finalist", line: "In recognition of advancing to the offline finale as one of the top 30 teams at Builder House 2027, hosted by Studio1.", unlock: "After The Cut", accent: "#7a45ee" },
  { kind: "top10", title: "Top 10 Finalist", line: "In recognition of finishing among the top 10 teams at Builder House 2027, hosted by Studio1.", unlock: "After judging", accent: "#16a046" },
  { kind: "winner", title: "Winner", line: "In recognition of winning first place at Builder House 2027, a two-stage hackathon hosted by Studio1.", unlock: "After awards", accent: "#f05a12" },
];
export const BADGES: { kind: BadgeKind; title: string; sub: string; unlock: string; c1: string; c2: string }[] = [
  { kind: "participant", title: "Builder", sub: "Builder", unlock: "After Round 1", c1: "#1a7fe8", c2: "#0d4fa3" },
  { kind: "finalist", title: "Top 30 Finalist", sub: "Top 30 Finalist", unlock: "After The Cut", c1: "#7a45ee", c2: "#5b2fc4" },
  { kind: "top10", title: "Top 10 Finalist", sub: "Top 10 Finalist", unlock: "After judging", c1: "#16a046", c2: "#0f7a33" },
  { kind: "winner", title: "Winner", sub: "Winner", unlock: "After awards", c1: "#f05a12", c2: "#c4410c" },
];

const loadImg = (src: string) =>
  new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

function family() { return getComputedStyle(document.body).fontFamily || "sans-serif"; }

function drawLogo(g: CanvasRenderingContext2D, x: number, y: number, h: number, color: string, variant: "inline" | "stacked" = "stacked", year = false) {
  const L = logoRects(variant, year);
  const s = h / L.H;
  g.fillStyle = color;
  L.rects.forEach((r) => g.fillRect(Math.round(x + r.x * s), Math.round(y + r.y * s), Math.ceil(r.w * s), Math.ceil(s)));
  return L.W * s;
}

function stamp(g: CanvasRenderingContext2D, W: number, H: number) {
  g.save();
  g.translate(W / 2, H / 2);
  g.rotate(-0.38);
  g.font = `800 ${Math.round(W * 0.11)}px ${family()}`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(229, 72, 77, 0.14)";
  g.fillText("PREVIEW", 0, 0);
  g.restore();
}

/**
 * Handwritten signature: a tall looped capital, a cursive run of arches with the odd ascender /
 * descender loop, a second smaller capital, and an underline flourish. Slanted, rising slightly,
 * drawn twice with a small offset so the stroke has pen pressure.
 */
function signature(g: CanvasRenderingContext2D, x: number, y: number, w: number, seed: number, color: string) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const path = new Path2D();
  // capital: tall loop
  path.moveTo(x + 4, y + 4);
  path.bezierCurveTo(x - 14, y - 58, x + 46, y - 104, x + 52, y - 62);
  path.bezierCurveTo(x + 56, y - 30, x + 14, y - 6, x + 30, y - 4);
  let px = x + 30, py = y - 4;
  const word = (letters: number, rise: number) => {
    for (let i = 0; i < letters; i++) {
      const ww = 15 + rnd() * 12, h = 14 + rnd() * 16, r = rnd();
      const nx = px + ww, ny = py - rise;
      if (r < 0.16) path.bezierCurveTo(px + ww * 1.1, py - h * 3.4, px - ww * 0.3, py - h * 3.2, nx, ny);       // ascender loop (l, h, b)
      else if (r < 0.28) path.bezierCurveTo(px + ww * 0.9, py + h * 2.8, px - ww * 0.2, py + h * 2.4, nx, ny);  // descender loop (g, y)
      else path.bezierCurveTo(px + ww * 0.15, py - h, px + ww * 0.85, py - h, nx, ny);                          // arch
      px = nx; py = ny;
    }
  };
  word(5 + Math.floor(rnd() * 2), 1.2);
  // second capital, smaller
  path.moveTo(px + 22, py + 2);
  path.bezierCurveTo(px + 10, py - 46, px + 52, py - 70, px + 56, py - 40);
  path.bezierCurveTo(px + 58, py - 18, px + 32, py - 4, px + 44, py - 2);
  px += 44; py -= 2;
  word(4 + Math.floor(rnd() * 3), 1.4);
  // underline flourish sweeping back under the name
  path.bezierCurveTo(px + 34, py + 6, x + w * 0.62, y + 34, x - 6, y + 26);

  g.save();
  g.translate(x, y); g.transform(1, 0, -0.28, 1, 0, 0); g.rotate(-0.05); g.translate(-x, -y);
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = color;
  g.lineWidth = 2.8; g.globalAlpha = 0.95; g.stroke(path);
  g.translate(0.9, 0.7); g.lineWidth = 1.6; g.globalAlpha = 0.55; g.stroke(path);
  g.restore();
}

/** Laurel branch: paired leaves along a curved stem; dir = -1 mirrors it. */
function laurel(g: CanvasRenderingContext2D, x: number, y: number, h: number, dir: 1 | -1, color: string) {
  g.save();
  g.translate(x, y); g.scale(dir, 1);
  const stem = (t: number) => {
    const ax = 0, ay = 0, bx = h * 0.42, by = -h * 0.42, cx = h * 0.2, cy = -h;
    const u = 1 - t;
    return {
      x: u * u * ax + 2 * u * t * bx + t * t * cx,
      y: u * u * ay + 2 * u * t * by + t * t * cy,
      a: Math.atan2(2 * u * (by - ay) + 2 * t * (cy - by), 2 * u * (bx - ax) + 2 * t * (cx - bx)),
    };
  };
  g.strokeStyle = color; g.lineWidth = h * 0.018; g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i <= 40; i++) { const p = stem(i / 40); if (i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); }
  g.stroke();
  g.fillStyle = color;
  const n = 8;
  for (let i = 0; i < n; i++) {
    const t = 0.1 + (i / (n - 1)) * 0.85, p = stem(t), size = h * (0.15 - t * 0.05);
    for (const side of [-1, 1]) {
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.a + side * 0.75);
      g.beginPath(); g.ellipse(size * 0.55, 0, size * 0.6, size * 0.22, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
  const tip = stem(1);
  g.save(); g.translate(tip.x, tip.y); g.rotate(tip.a);
  g.beginPath(); g.ellipse(h * 0.05, 0, h * 0.075, h * 0.026, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  g.restore();
}

/** Foil seal with the event name around the rim. */
function seal(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, F: string) {
  g.save();
  g.beginPath();
  for (let i = 0; i <= 72; i++) { const a = (i / 72) * Math.PI * 2, rr = r + (i % 2 ? 0 : 5); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.fillStyle = color; g.fill();
  g.beginPath(); g.arc(cx, cy, r - 12, 0, Math.PI * 2); g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.arc(cx, cy, r - 44, 0, Math.PI * 2); g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1.5; g.stroke();
  const text = "BUILDER HOUSE 2027 · STUDIO1 · ";
  g.fillStyle = "#ffffff"; g.font = `700 15px ${F}`; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < text.length; i++) {
    const a = (i / text.length) * Math.PI * 2 - Math.PI / 2;
    g.save(); g.translate(cx + Math.cos(a) * (r - 28), cy + Math.sin(a) * (r - 28)); g.rotate(a + Math.PI / 2); g.fillText(text[i], 0, 0); g.restore();
  }
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? (r - 44) * 0.32 : (r - 44) * 0.78; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = "#ffffff"; g.fill();
  g.restore();
}

/** Wraps text to a max width; returns the lines. */
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []; let line = "";
  for (const word of text.split(" ")) {
    const t = line ? `${line} ${word}` : word;
    if (g.measureText(t).width > max && line) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
}

function tierPlanet(kind: CertKind): Grid {
  if (kind === "participation") {
    return sphere(11, (nx, ny, lv) => {
      const crater = [[-0.3, -0.2, 0.22], [0.35, 0.25, 0.18], [0.1, -0.5, 0.12], [-0.2, 0.45, 0.14]].some(([cx, cy, r]) => Math.hypot(nx - cx, ny - cy) < r);
      return (crater ? ["#3d4048", "#565a63", "#7c808a", "#9da1aa"] : ["#565a63", "#8a8e98", "#b9bcc4", "#e4e6ea"])[lv];
    });
  }
  if (kind === "finalist") {
    return sphere(11, (nx, ny, lv) => {
      const land = Math.sin(nx * 5.2 + 1) + Math.cos(ny * 4.6 - nx * 2) > 0.7;
      const cloud = Math.sin(nx * 9 + ny * 3) > 0.92;
      if (cloud) return ["#9fb0c8", "#d6e0ee", "#f1f5fb", "#ffffff"][lv];
      return (land ? ["#1f6630", "#3d9140", "#6dbb4f", "#a2dc7a"] : ["#123e8a", "#1a63c9", "#3a8ff0", "#7cc0ff"])[lv];
    });
  }
  if (kind === "top10") {
    const body = sphere(10, (nx, ny, lv) => (Math.sin(ny * 7) > 0.2 ? ["#8f7748", "#c9ad72", "#e6d29e", "#f8ecc6"] : ["#6f5c39", "#a68b5a", "#cdb381", "#e7d3a4"])[lv]);
    const W = body.W + 16, H = body.H + 6;
    const out: Grid = { W, H, cells: Array(W * H).fill(null) };
    const put = (x: number, y: number, c: string | null) => { if (c && x >= 0 && y >= 0 && x < W && y < H) out.cells[y * W + x] = c; };
    for (let a2 = 0; a2 < Math.PI * 2; a2 += 0.01) {
      const x = Math.round(W / 2 + Math.cos(a2) * (W / 2 - 1)), y = Math.round(H / 2 + Math.sin(a2) * 3.2);
      if (Math.sin(a2) < 0) put(x, y, "#b9a57d");
    }
    for (let y = 0; y < body.H; y++) for (let x = 0; x < body.W; x++) put(x + 8, y + 3, body.cells[y * body.W + x]);
    for (let a2 = 0; a2 < Math.PI * 2; a2 += 0.01) {
      const x = Math.round(W / 2 + Math.cos(a2) * (W / 2 - 1)), y = Math.round(H / 2 + Math.sin(a2) * 3.2);
      if (Math.sin(a2) >= 0) put(x, y, "#e2d1a8");
    }
    return out;
  }
  // winner: radiant Sun with pixel rays
  const core = sphere(10, (_nx, _ny, lv) => ["#f08a00", "#ffae00", "#ffd21f", "#fff3a0"][lv]);
  const W = core.W + 10, H = core.H + 10;
  const out: Grid = { W, H, cells: Array(W * H).fill(null) };
  const put = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < W && y < H) out.cells[y * W + x] = c; };
  for (let k = 0; k < 16; k++) {
    const a2 = (k / 16) * Math.PI * 2, long = k % 2 === 0;
    for (let r = 12; r <= (long ? 15 : 13.5); r += 0.5) put(Math.round(W / 2 + Math.cos(a2) * r), Math.round(H / 2 + Math.sin(a2) * r), long ? "#ffd21f" : "#ffae00");
  }
  for (let y = 0; y < core.H; y++) for (let x = 0; x < core.W; x++) { const c = core.cells[y * core.W + x]; if (c) put(x + 5, y + 5, c); }
  return out;
}

export async function drawCertificate(kind: CertKind, name: string, locked: boolean) {
  const c = CERTS.find((x) => x.kind === kind)!;
  const W = 2000, H = 1414;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!;
  if (document.fonts?.ready) await document.fonts.ready;
  const F = family();
  const ink = "#111013", muted = "#77737d";
  const PW = 560, px0 = W - PW;

  // paper
  g.fillStyle = "#fbfaf7"; g.fillRect(0, 0, W, H);

  // right: quiet pixel space panel (tier planet + astronaut only)
  g.fillStyle = "#07070c"; g.fillRect(px0, 0, PW, H);
  let seed = 31;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    g.globalAlpha = 0.3 + rnd() * 0.6;
    g.fillStyle = rnd() > 0.85 ? "#ffd21f" : "#ffffff";
    g.fillRect(px0 + Math.floor(rnd() * PW / 6) * 6, Math.floor(rnd() * H / 6) * 6, 6, 6);
  }
  g.globalAlpha = 1;
  const planet = tierPlanet(kind);
  drawGrid(g, planet, px0 + PW / 2 - (planet.W * 12) / 2, 330 - (planet.H * 12) / 2, 12);
  const A = ASTRO_DATA, as = 15;
  drawGrid(g, { W: A.W, H: A.H, cells: (() => { const cells: (string | null)[] = Array(A.W * A.H).fill(null); A.px.forEach((p) => { cells[p.y * A.W + p.x] = p.c; }); return cells; })() }, px0 + PW / 2 - (A.W * as) / 2, 640, as);

  // left: classic certificate layout, centred in the paper area
  const cx = px0 / 2;
  type LS = CanvasRenderingContext2D & { letterSpacing?: string };
  g.strokeStyle = "rgba(17,16,19,0.14)"; g.lineWidth = 2; g.strokeRect(46, 46, px0 - 92, H - 92);
  g.strokeStyle = c.accent; g.globalAlpha = 0.45; g.lineWidth = 1; g.strokeRect(60, 60, px0 - 120, H - 120); g.globalAlpha = 1;

  // logos
  drawLogo(g, 130, 124, 34, ink, "inline", true);
  const s1 = await loadImg("/studio1-logo.svg");
  if (s1) { const h = 38, w = (s1.width / s1.height) * h; g.drawImage(s1, px0 - 130 - w, 122, w, h); }

  g.textAlign = "center"; g.textBaseline = "alphabetic";
  // eyebrow
  g.fillStyle = muted; g.font = `600 28px ${F}`;
  (g as LS).letterSpacing = "10px";
  g.fillText(kind === "participation" ? "CERTIFICATE OF PARTICIPATION" : "CERTIFICATE OF ACHIEVEMENT", cx, 300);
  (g as LS).letterSpacing = "0px";

  // award title flanked by laurels
  g.font = `800 ${c.title.length > 14 ? 78 : 88}px ${F}`;
  const tw = Math.min(g.measureText(c.title).width, 760);
  g.fillStyle = c.accent; g.fillText(c.title, cx, 452, 760);
  laurel(g, cx - tw / 2 - 40, 478, 150, -1, c.accent);
  laurel(g, cx + tw / 2 + 40, 478, 150, 1, c.accent);

  // recipient
  g.fillStyle = muted; g.font = `500 30px ${F}`;
  g.fillText("This certificate is proudly presented to", cx, 580);
  g.fillStyle = ink; g.font = `800 ${name.length > 18 ? 96 : 112}px ${F}`;
  g.fillText(name, cx, 712, px0 - 320);
  g.fillStyle = "rgba(17,16,19,0.18)"; g.fillRect(cx - 360, 752, 720, 2);

  // citation
  g.fillStyle = "#4a4650"; g.font = `500 30px ${F}`;
  wrap(g, c.line, 900).forEach((l, i) => g.fillText(l, cx, 822 + i * 46));

  // signatures either side of the seal
  const sigs: [string, string, number, number][] = [["Organiser", "Studio1", cx - 400, 11], ["Programme Lead", "Builder House 2027", cx + 400, 29]];
  sigs.forEach(([role, org, x, sd]) => {
    signature(g, x - 130, 1112, 260, sd, "#1b2a6b");
    g.fillStyle = "rgba(17,16,19,0.3)"; g.fillRect(x - 170, 1150, 340, 2);
    g.fillStyle = ink; g.font = `600 26px ${F}`; g.textAlign = "center"; g.fillText(role, x, 1192);
    g.fillStyle = muted; g.font = `500 22px ${F}`; g.fillText(org, x, 1226);
  });
  seal(g, cx, 1150, 96, c.accent, F);
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillStyle = muted; g.font = `500 22px ${F}`; g.fillText("Kolkata · 2027", cx, 1300);

  if (locked) stamp(g, W, H);
  return cv;
}

/** Google-Developer-style badge: one bold circular emblem, minimal text, light card. */
export async function drawBadge(kind: BadgeKind, name: string, locked: boolean) {
  const b = BADGES.find((x) => x.kind === kind)!;
  const S = 1080;
  const cv = document.createElement("canvas");
  cv.width = S; cv.height = S;
  const g = cv.getContext("2d")!;
  if (document.fonts?.ready) await document.fonts.ready;
  const F = family();
  const cx = S / 2, cy = 420;

  g.fillStyle = "#ffffff"; g.fillRect(0, 0, S, S);

  // emblem: coloured disc, white ring, pixel medal inside
  g.beginPath(); g.arc(cx, cy, 300, 0, Math.PI * 2); g.fillStyle = b.c1 + "1a"; g.fill();
  g.beginPath(); g.arc(cx, cy, 250, 0, Math.PI * 2); g.fillStyle = b.c1; g.fill();
  g.beginPath(); g.arc(cx, cy, 228, 0, Math.PI * 2); g.lineWidth = 10; g.strokeStyle = "rgba(255,255,255,0.9)"; g.stroke();
  const medal = medalGrid(b.kind);
  const mc = 13;
  drawGrid(g, medal, cx - (medal.W * mc) / 2, cy - (medal.H * mc) / 2 + 6, mc);

  // text: name of badge, event, recipient
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillStyle = "#111013"; g.font = `700 64px ${F}`;
  g.fillText(b.title, cx, 820);
  g.fillStyle = "#77737d"; g.font = `500 30px ${F}`;
  g.fillText("Builder House 2027", cx, 870);
  g.fillStyle = "#3b3740"; g.font = `500 28px ${F}`;
  g.fillText(`Awarded to ${name}`, cx, 916, S - 200);

  // logos row
  const L = logoRects("inline", true), lh = 22, lw = L.W * (lh / L.H);
  const s1 = await loadImg("/studio1-logo.svg");
  const sh = 28, sw = s1 ? (s1.width / s1.height) * sh : 0;
  const gap = 40, total = lw + gap + sw, x0 = cx - total / 2;
  drawLogo(g, x0, 990, lh, "#111013", "inline", true);
  g.fillStyle = "rgba(17,16,19,0.15)"; g.fillRect(x0 + lw + gap / 2 - 1, 986, 2, 30);
  if (s1) g.drawImage(s1, x0 + lw + gap, 987, sw, sh);

  if (locked) stamp(g, S, S);
  return cv;
}

export function canvasToBlob(cv: HTMLCanvasElement) {
  return new Promise<Blob | null>((res) => cv.toBlob(res, "image/png"));
}
export async function downloadCanvas(cv: HTMLCanvasElement, file: string) {
  const blob = await canvasToBlob(cv);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = file;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
