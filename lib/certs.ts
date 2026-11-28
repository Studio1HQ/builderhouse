// Canvas renderers for certificates and rank badges (client-side only).
import { logoRects } from "@/components/PixelLogo";
import { ASTRO_DATA } from "@/components/Sprites";
import { draw as drawGrid, sphere, type Grid } from "@/lib/pixelgrid";
import { medalGrid } from "@/lib/medals";
import { SITE_URL } from "@/lib/site";

const VERIFY_HOST = SITE_URL.replace(/^https?:\/\//, "");

export type CertKind = "participation" | "finalist" | "top10" | "runner2" | "runner1" | "winner";
export type BadgeKind = "participant" | "finalist" | "top10" | "runner2" | "runner1" | "winner";

export const CERTS: { kind: CertKind; title: string; line: string; unlock: string; accent: string }[] = [
  { kind: "participation", title: "Participation", line: "In recognition of building and shipping a project during Builder House 2027, a two-stage hackathon hosted by Studio1.", unlock: "After Round 1", accent: "#1a7fe8" },
  { kind: "finalist", title: "Top 30 Finalist", line: "In recognition of advancing to the offline finale as one of the top 30 teams at Builder House 2027, hosted by Studio1.", unlock: "After The Cut", accent: "#7a45ee" },
  { kind: "top10", title: "Top 10 Finalist", line: "In recognition of finishing among the top 10 teams at Builder House 2027, hosted by Studio1.", unlock: "After judging", accent: "#16a046" },
  { kind: "runner2", title: "Second Runner-up", line: "In recognition of finishing third overall at Builder House 2027, a two-stage hackathon hosted by Studio1.", unlock: "After awards", accent: "#b4622a" },
  { kind: "runner1", title: "First Runner-up", line: "In recognition of finishing second overall at Builder House 2027, a two-stage hackathon hosted by Studio1.", unlock: "After awards", accent: "#4b6584" },
  { kind: "winner", title: "Winner", line: "In recognition of winning first place at Builder House 2027, a two-stage hackathon hosted by Studio1.", unlock: "After awards", accent: "#d4920a" },
];
export const BADGES: { kind: BadgeKind; title: string; sub: string; unlock: string; c1: string; c2: string }[] = [
  { kind: "participant", title: "Builder", sub: "Builder", unlock: "After Round 1", c1: "#1a7fe8", c2: "#0d4fa3" },
  { kind: "finalist", title: "Top 30 Finalist", sub: "Top 30 Finalist", unlock: "After The Cut", c1: "#7a45ee", c2: "#5b2fc4" },
  { kind: "top10", title: "Top 10 Finalist", sub: "Top 10 Finalist", unlock: "After judging", c1: "#16a046", c2: "#0f7a33" },
  { kind: "runner2", title: "Second Runner-up", sub: "Second Runner-up", unlock: "After awards", c1: "#b4622a", c2: "#8a4519" },
  { kind: "runner1", title: "First Runner-up", sub: "First Runner-up", unlock: "After awards", c1: "#4b6584", c2: "#334a63" },
  { kind: "winner", title: "Winner", sub: "Winner", unlock: "After awards", c1: "#d4920a", c2: "#a86f00" },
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

/** Signatories shown on certificates (set real names in env before issuing). */
const SIGNERS = [
  { name: process.env.NEXT_PUBLIC_CERT_SIGNER1_NAME || "Builder House", role: process.env.NEXT_PUBLIC_CERT_SIGNER1_ROLE || "Organiser, Studio1" },
  { name: process.env.NEXT_PUBLIC_CERT_SIGNER2_NAME || "Studio One", role: process.env.NEXT_PUBLIC_CERT_SIGNER2_ROLE || "Programme Lead" },
];

/** Loads the bundled signature script (Mrs Saint Delafield, OFL) once. */
let sigFontReady: Promise<boolean> | null = null;
function loadSigFont() {
  if (!sigFontReady) {
    sigFontReady = (async () => {
      try {
        const f = new FontFace("BH Signature", "url(/fonts/signature.woff2)");
        await f.load();
        document.fonts.add(f);
        return true;
      } catch { return false; }
    })();
  }
  return sigFontReady;
}

/**
 * Laurel branch, as on award seals: a gently curved stem with paired lanceolate leaves (outer leaves
 * larger and more open, inner leaves smaller and tucked), shrinking toward a single tip leaf.
 * `inner` is the x of the edge facing the title; side says which side of the title it sits on.
 */
function laurel(g: CanvasRenderingContext2D, inner: number, bottom: number, h: number, side: "left" | "right", color: string) {
  g.save();
  // draw as a left branch; mirror around `inner` for the right one
  if (side === "right") { g.translate(inner, 0); g.scale(-1, 1); g.translate(-inner, 0); }
  const sx = inner - h * 0.1;                                  // stem's start/end x
  const P0 = { x: sx, y: bottom }, P1 = { x: sx - h * 0.3, y: bottom - h * 0.52 }, P2 = { x: sx + h * 0.02, y: bottom - h };
  const at = (t: number) => {
    const u = 1 - t;
    const x = u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x, y = u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y;
    const tx = 2 * u * (P1.x - P0.x) + 2 * t * (P2.x - P1.x), ty = 2 * u * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
    const l = Math.hypot(tx, ty);
    return { x, y, tx: tx / l, ty: ty / l };
  };
  // pointed leaf along +x: full in the lower third, long fine tip
  const leaf = (len: number) => {
    const w = len * 0.17;
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.22, -w, len * 0.66, -w, len, 0);
    g.bezierCurveTo(len * 0.66, w, len * 0.22, w, 0, 0);
    g.fill();
  };
  const place = (x: number, y: number, dx: number, dy: number, len: number) => {
    g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); leaf(len); g.restore();
  };
  // stem
  g.strokeStyle = color; g.lineCap = "round"; g.lineWidth = h * 0.014;
  g.beginPath(); g.moveTo(P0.x, P0.y); g.quadraticCurveTo(P1.x, P1.y, P2.x, P2.y); g.stroke();
  g.fillStyle = color;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const t = 0.08 + (i / (n - 1)) * 0.8, q = at(t);
    const nx = q.ty, ny = -q.tx;                                // outward normal (away from the title)
    const len = h * (0.27 - t * 0.1);
    const ao = 0.56, ai = 0.36;                                 // opening angles, outer / inner
    place(q.x, q.y, q.tx * Math.cos(ao) + nx * Math.sin(ao), q.ty * Math.cos(ao) + ny * Math.sin(ao), len);
    const qi = at(Math.min(0.95, t + 0.045));
    g.globalAlpha = 0.9;
    place(qi.x, qi.y, qi.tx * Math.cos(ai) - nx * Math.sin(ai), qi.ty * Math.cos(ai) - ny * Math.sin(ai), len * 0.78);
    g.globalAlpha = 1;
  }
  const tip = at(1);
  place(tip.x, tip.y, tip.tx, tip.ty, h * 0.17);
  g.restore();
}

/** Draws a paragraph left-aligned with "Builder House 2027" and "Studio1" set in bold. */
function richParagraph(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number, F: string, size: number) {
  const BOLD = /(Builder House 2027|Studio1)/g;
  const words: { w: string; b: boolean }[] = [];
  text.split(BOLD).forEach((part, i) => {
    const bold = i % 2 === 1;
    part.split(/(\s+)/).filter((w) => w.length).forEach((w) => words.push({ w, b: bold }));
  });
  const font = (b: boolean) => `${b ? 700 : 500} ${size}px ${F}`;
  let cx = x, cy = y;
  for (const t of words) {
    g.font = font(t.b);
    const w = g.measureText(t.w).width;
    if (/^\s+$/.test(t.w)) { if (cx > x) cx += w; continue; }
    if (cx + w > x + max && cx > x) { cx = x; cy += lh; }
    g.fillStyle = t.b ? "#111013" : "#4a4650";
    g.fillText(t.w, cx, cy);
    cx += w;
  }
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
  if (kind === "runner1") {
    return sphere(11, (nx, ny, lv) => (Math.sin(nx * 6 + ny * 2) > 0.55 ? ["#5d6676", "#8b95a7", "#b9c2d0", "#e6ebf2"] : ["#6c7586", "#9aa4b5", "#c9d1dd", "#f1f4f8"])[lv]);
  }
  if (kind === "runner2") {
    return sphere(11, (nx, ny, lv) => (Math.sin(ny * 7 + nx) > 0.3 ? ["#6e3414", "#9c4f22", "#c9743c", "#eaa66d"] : ["#7d3d18", "#ad5b2a", "#d8854b", "#f2b984"])[lv]);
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

export async function drawCertificate(kind: CertKind, name: string, locked: boolean, id = "") {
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

  // left: editorial layout on one left margin
  type LS = CanvasRenderingContext2D & { letterSpacing?: string };
  const hasSig = await loadSigFont();
  const L = 150, R = px0 - 150;

  // header: both logos, larger, on one baseline
  drawLogo(g, L, 122, 42, ink, "inline", true);
  const s1 = await loadImg("/studio1-logo.svg");
  if (s1) { const h = 54, w = (s1.width / s1.height) * h; g.drawImage(s1, R - w, 116, w, h); }

  g.textAlign = "left"; g.textBaseline = "alphabetic";
  // eyebrow
  g.fillStyle = muted; g.font = `600 24px ${F}`;
  (g as LS).letterSpacing = "5px";
  g.fillText(kind === "participation" ? "CERTIFICATE OF PARTICIPATION" : "CERTIFICATE OF ACHIEVEMENT", L, 330);
  (g as LS).letterSpacing = "0px";

  // award title as a heading, framed by laurel sprigs (no pill)
  const lh = 82, gap = 22, base = 452;                          // branch height; title baseline
  g.font = `800 62px ${F}`;
  const tw = g.measureText(c.title).width;
  const lInner = L + lh * 0.5, tx0 = lInner + gap;            // left branch hugs the title
  const bot = base - 22 + lh / 2;                                // branches centred on the title's x-height
  laurel(g, lInner, bot, lh, "left", c.accent);
  g.fillStyle = c.accent;
  g.fillText(c.title, tx0, base);
  laurel(g, tx0 + tw + gap, bot, lh, "right", c.accent);

  // recipient
  g.fillStyle = muted; g.font = `500 28px ${F}`;
  g.fillText("Presented to", L, 548);
  g.fillStyle = ink; g.font = `800 ${name.length > 18 ? 100 : 116}px ${F}`;
  (g as LS).letterSpacing = "-2px";
  g.fillText(name, L - 4, 668, R - L);
  (g as LS).letterSpacing = "0px";

  // citation
  richParagraph(g, c.line, L, 752, Math.min(980, R - L), 46, F, 30);

  // signatures (left) and seal (right)
  SIGNERS.forEach((sgn, i) => {
    const x = L + i * 440;
    g.fillStyle = "#1b2a6b";
    g.font = hasSig ? `400 76px "BH Signature"` : `italic 500 40px ${F}`;
    g.fillText(sgn.name, x + 4, 1122, 360);
    g.fillStyle = "rgba(17,16,19,0.28)"; g.fillRect(x, 1146, 360, 2);
    g.fillStyle = ink; g.font = `600 24px ${F}`; g.fillText(sgn.role.split(",")[0], x, 1188);
    g.fillStyle = muted; g.font = `500 21px ${F}`; g.fillText(sgn.role.includes(",") ? sgn.role.split(",")[1].trim() : "Builder House 2027", x, 1220);
  });
  // footer: certificate ID and where to verify it (issued certificates only)
  if (id) {
    g.fillStyle = muted; g.font = `500 20px ${F}`;
    g.fillText(`Certificate ID  ${id}`, L, 1332);
    g.textAlign = "right"; g.fillText(`Verify at ${VERIFY_HOST}/verify/${id}`, R, 1332);
    g.textAlign = "left";
  }

  if (locked) stamp(g, W, H);
  return cv;
}

/** Google-Developer-style badge: one bold circular emblem, minimal text, light card. */
export async function drawBadge(kind: BadgeKind, name: string, locked: boolean, id = "") {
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
  g.fillStyle = "#3b3740"; g.font = `500 30px ${F}`;
  g.fillText(`Awarded to ${name}`, cx, 880, S - 200);

  // logos row
  const L = logoRects("inline", true), lh = 22, lw = L.W * (lh / L.H);
  const s1 = await loadImg("/studio1-logo.svg");
  const sh = 28, sw = s1 ? (s1.width / s1.height) * sh : 0;
  const gap = 40, total = lw + gap + sw, x0 = cx - total / 2;
  drawLogo(g, x0, 990, lh, "#111013", "inline", true);
  g.fillStyle = "rgba(17,16,19,0.15)"; g.fillRect(x0 + lw + gap / 2 - 1, 986, 2, 30);
  if (s1) g.drawImage(s1, x0 + lw + gap, 987, sw, sh);
  if (id) { g.textAlign = "center"; g.fillStyle = "#9a96a0"; g.font = `500 20px ${F}`; g.fillText(`Verify at ${VERIFY_HOST}/verify/${id}`, cx, 1052); }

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
