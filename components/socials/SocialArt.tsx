"use client";

import { useEffect, useRef } from "react";
import PixelLogo, { textRuns, textWidth } from "@/components/PixelLogo";
import PixelPlanet from "@/components/PixelPlanet";
import { Satellite } from "@/components/Sprites";

/**
 * Social media artwork (rendered at exact pixel sizes by scripts/render-socials.mjs).
 * Original pixel solar system: a textured sun in the corner, planets curving away from it,
 * and the Builder House lockup with "coming soon" messaging.
 */
import { FORMATS, type Format } from "@/lib/socials";
import { SITE_URL } from "@/lib/site";


/* Minimal series: one big planet, a glowing pixel line, a sparkle and drifting dust. */
type MinKind = "moon" | "earth" | "jupiter" | "saturn" | "mars" | "neptune" | "venus";
const MINIMAL: Partial<Record<Format, { kind: MinKind; lines: string[]; d: number; cy: number }>> = {
  moon: { kind: "moon", lines: ["SEE YOU IN", "KOLKATA."], d: 0.62, cy: 0.52 },
  earth: { kind: "earth", lines: ["BUILD", "SOMETHING REAL."], d: 0.62, cy: 0.52 },
  "moon-story": { kind: "moon", lines: ["SEE YOU IN", "KOLKATA."], d: 0.8, cy: 0.5 },
  "earth-story": { kind: "earth", lines: ["BUILD", "SOMETHING REAL."], d: 0.8, cy: 0.5 },
  jupiter: { kind: "jupiter", lines: ["THINK BIG.", "SHIP BIGGER."], d: 0.66, cy: 0.53 },
  saturn: { kind: "saturn", lines: ["BRING", "YOUR TEAM."], d: 0.44, cy: 0.53 },
  mars: { kind: "mars", lines: ["SHIP IT."], d: 0.6, cy: 0.53 },
  neptune: { kind: "neptune", lines: ["STAY", "TUNED."], d: 0.6, cy: 0.53 },
  venus: { kind: "venus", lines: ["REGISTRATIONS", "OPEN SOON."], d: 0.6, cy: 0.54 },
};

type Body = { kind: "mercury" | "venus" | "earth" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "moon"; x: number; y: number; d: number };
type Layout = { sun: { x: number; y: number; d: number }; bodies: Body[]; text: { x: number; y: number; w: number; align: "left" | "center" | "right" } };

// x / y = centre as a fraction of width / height; d = diameter as a fraction of the shorter side
const LAYOUTS: Partial<Record<Format, Layout>> = {
  post: {
    sun: { x: 1.02, y: -0.02, d: 0.86 },
    bodies: [
      { kind: "mercury", x: 0.6, y: 0.13, d: 0.05 }, { kind: "venus", x: 0.49, y: 0.19, d: 0.085 },
      { kind: "earth", x: 0.355, y: 0.26, d: 0.115 }, { kind: "mars", x: 0.235, y: 0.355, d: 0.075 },
      { kind: "jupiter", x: 0.17, y: 0.58, d: 0.27 }, { kind: "saturn", x: 0.27, y: 0.86, d: 0.25 },
      { kind: "uranus", x: 0.08, y: 0.85, d: 0.09 },
    ],
    text: { x: 0.94, y: 0.6, w: 0.5, align: "right" },
  },
  story: {
    sun: { x: 1.05, y: -0.01, d: 0.95 },
    bodies: [
      { kind: "mercury", x: 0.55, y: 0.11, d: 0.05 }, { kind: "venus", x: 0.42, y: 0.155, d: 0.085 },
      { kind: "earth", x: 0.28, y: 0.215, d: 0.12 }, { kind: "mars", x: 0.16, y: 0.28, d: 0.075 },
      { kind: "jupiter", x: 0.22, y: 0.41, d: 0.3 }, { kind: "saturn", x: 0.66, y: 0.43, d: 0.27 },
      { kind: "neptune", x: 0.84, y: 0.3, d: 0.1 },
    ],
    text: { x: 0.5, y: 0.6, w: 0.82, align: "center" },
  },
  landscape: {
    sun: { x: 1.0, y: -0.06, d: 0.9 },
    bodies: [
      { kind: "mercury", x: 0.74, y: 0.42, d: 0.05 }, { kind: "venus", x: 0.67, y: 0.55, d: 0.08 },
      { kind: "earth", x: 0.6, y: 0.72, d: 0.12 }, { kind: "mars", x: 0.7, y: 0.86, d: 0.07 },
      { kind: "jupiter", x: 0.86, y: 0.8, d: 0.3 }, { kind: "saturn", x: 0.5, y: 0.25, d: 0.2 },
    ],
    text: { x: 0.06, y: 0.5, w: 0.44, align: "left" },
  },
  "x-header": {
    sun: { x: 1.02, y: 0.5, d: 1.2 },
    bodies: [
      { kind: "mercury", x: 0.74, y: 0.5, d: 0.08 }, { kind: "venus", x: 0.68, y: 0.36, d: 0.12 },
      { kind: "earth", x: 0.6, y: 0.62, d: 0.17 }, { kind: "mars", x: 0.53, y: 0.3, d: 0.1 },
      { kind: "jupiter", x: 0.44, y: 0.62, d: 0.42 }, { kind: "saturn", x: 0.34, y: 0.28, d: 0.32 },
    ],
    text: { x: 0.05, y: 0.5, w: 0.27, align: "left" },
  },
  "email-banner": {
    sun: { x: 1.04, y: 0.45, d: 1.25 },
    bodies: [
      { kind: "mercury", x: 0.76, y: 0.5, d: 0.07 }, { kind: "venus", x: 0.7, y: 0.3, d: 0.11 },
      { kind: "earth", x: 0.62, y: 0.66, d: 0.17 }, { kind: "mars", x: 0.55, y: 0.28, d: 0.09 },
      { kind: "jupiter", x: 0.45, y: 0.62, d: 0.4 }, { kind: "saturn", x: 0.36, y: 0.24, d: 0.28 },
    ],
    text: { x: 0.06, y: 0.5, w: 0.3, align: "left" },
  },
  "linkedin-banner": {
    sun: { x: 1.02, y: 0.5, d: 1.25 },
    bodies: [
      { kind: "mercury", x: 0.76, y: 0.52, d: 0.08 }, { kind: "venus", x: 0.7, y: 0.32, d: 0.12 },
      { kind: "earth", x: 0.63, y: 0.64, d: 0.18 }, { kind: "mars", x: 0.56, y: 0.3, d: 0.1 },
      { kind: "jupiter", x: 0.48, y: 0.6, d: 0.44 }, { kind: "saturn", x: 0.39, y: 0.3, d: 0.32 },
    ],
    text: { x: 0.04, y: 0.5, w: 0.26, align: "left" },
  },
};

/* ---------- textured pixel sun (canvas, dithered plasma) ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
const SUN_RAMP = ["#7a1d05", "#b8320a", "#e2520f", "#f47c16", "#fba52a", "#ffcf4a", "#ffe98c", "#fff7d1"];
function hash(x: number, y: number) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function PixelSun({ cells = 120, className }: { cells?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext("2d");
    if (!cv || !g) return;
    const N = cells, pad = Math.round(N * 0.1), S = N + pad * 2;
    cv.width = S; cv.height = S;
    const img = g.createImageData(S, S), d = img.data;
    const rgb = SUN_RAMP.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    const c = S / 2, R = N / 2;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, r = Math.hypot(dx, dy) / R, o = (y * S + x) * 4;
      const b = BAYER[(y & 3) * 4 + (x & 3)];
      if (r > 1) { // corona: dithered glow fading out
        const glow = Math.max(0, 1 - (r - 1) / 0.2);
        if (glow * 0.9 > b + 0.05) { const k = glow > 0.6 ? 2 : 1; d[o] = rgb[k][0]; d[o + 1] = rgb[k][1]; d[o + 2] = rgb[k][2]; d[o + 3] = 255; }
        continue;
      }
      // photosphere: bright core, limb darkening toward the edge, gentle granulation
      const gran = noise(x / 3.2, y / 3.2) * 0.65 + noise(x / 9, y / 9) * 0.35;
      let v = 0.95 - Math.pow(r, 2.2) * 0.62 + (gran - 0.5) * 0.16;
      if (r > 0.97) v = 0.42; // crisp dark rim
      v += (b - 0.5) * 0.06;
      const k = Math.max(0, Math.min(SUN_RAMP.length - 1, Math.round(v * (SUN_RAMP.length - 1))));
      d[o] = rgb[k][0]; d[o + 1] = rgb[k][1]; d[o + 2] = rgb[k][2]; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, [cells]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

function PixelText({ text, color, className }: { text: string; color: string; className?: string }) {
  const W = textWidth(text);
  return (
    <svg className={className} viewBox={`0 0 ${W} 7`} shapeRendering="crispEdges" role="img" aria-label={text}>
      {textRuns(text, 0, 0).map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w + 0.02} height={1.02} fill={color} />)}
    </svg>
  );
}

/* Milky Way: a soft diagonal band of fine stars and faint glow, drawn at full resolution */
function MilkyWay({ w, h, className }: { w: number; h: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext("2d");
    if (!cv || !g) return;
    cv.width = w; cv.height = h;
    // band runs from bottom-left to top-right
    const ax = -0.1 * w, ay = 0.95 * h, bx = 1.1 * w, by = 0.05 * h;
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    const width = Math.min(w, h) * 0.16;
    const dist = (x: number, y: number) => Math.abs((x - ax) * uy - (y - ay) * ux);
    // glow: many soft blobs along the band, warm core fading to cool edges
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 90; i++) {
      const t = hash(i, 1) , off = (hash(i, 2) - 0.5) * width * 1.2;
      const x = ax + ux * len * t - uy * off, y = ay + uy * len * t + ux * off;
      const r = width * (0.5 + hash(i, 3) * 0.9);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const warm = Math.abs(off) < width * 0.3;
      gr.addColorStop(0, warm ? "rgba(255,226,196,0.045)" : "rgba(170,180,255,0.035)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // dark dust lane through the middle of the band
    g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 40; i++) {
      const t = hash(i, 7), off = (noise(i * 0.7, 3) - 0.5) * width * 0.35;
      const x = ax + ux * len * t - uy * off, y = ay + uy * len * t + ux * off;
      const r = width * (0.18 + hash(i, 8) * 0.25);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(5,5,8,0.35)"); gr.addColorStop(1, "rgba(5,5,8,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    // stars: dense in the band, sparse elsewhere; 1px, a few brighter
    const n = Math.round((w * h) / 140);
    for (let i = 0; i < n; i++) {
      const x = hash(i, 11) * w, y = hash(i, 12) * h;
      const d = dist(x, y) / width;
      const p = Math.exp(-d * d * 1.6) * 0.92 + 0.08;
      if (hash(i, 13) > p) continue;
      const bright = hash(i, 14);
      const a = 0.25 + bright * 0.6;
      g.fillStyle = bright > 0.97 ? `rgba(255,240,220,${a})` : bright > 0.8 ? `rgba(210,225,255,${a})` : `rgba(255,255,255,${a * 0.8})`;
      const sz = bright > 0.985 ? 2 : 1;
      g.fillRect(Math.round(x), Math.round(y), sz, sz);
    }
  }, [w, h]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 0 L22.2 17.8 L40 20 L22.2 22.2 L20 40 L17.8 22.2 L0 20 L17.8 17.8 Z" fill="#f4efe6" />
    </svg>
  );
}

function MinimalArt({ format }: { format: Format }) {
  const { w, h } = FORMATS[format];
  const m = MINIMAL[format]!;
  const s = Math.min(w, h), tall = h > w;
  return (
    <div className={`sx sxm ${tall ? "sxm-tall" : ""}`} style={{ width: w, height: h }}>
      <MilkyWay w={w} h={h} className="sxm-milky" />
      <div className="sxm-caption">
        {m.lines.map((l) => <PixelText key={l} text={l} color="#ffd94a" className="sxm-line" />)}
      </div>
      <div className="sx-body sxm-planet" style={{ left: w / 2, top: m.cy * h, width: m.d * s * (m.kind === "saturn" ? 1.9 : 1) }}>
        <PixelPlanet kind={m.kind} cells={Math.round((m.d * s * (m.kind === "saturn" ? 1.9 : 1)) / 4)} speed={0} tilt={m.kind === "saturn" ? -0.3 : 0} viewLat={m.kind === "earth" ? 18 : 0} startLon={20} light={[-0.3, 0.32, 0.9]} className="sx-px" />
      </div>
      <Sparkle className="sxm-spark" />
      <div className="sxm-foot">
        <PixelLogo year className="sxm-logo" />
        <span className="sxm-tag">Kolkata&apos;s flagship hackathon</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="sxm-s1" />
      </div>
    </div>
  );
}

/* Poster series: pixel headline centred over deep space, with the solar system along the bottom
   (the sun in the corner, the planets in a gentle arch away from it).
   top = where the text block starts and sat = the satellite's height, as fractions of the height; k = type scale.
   Sun and planets: x / y = centre as a fraction of width / height, d = diameter as a fraction of the shorter side. */
type Scene = { top: number; k: number; sat: number; sun: { x: number; y: number; d: number }; bodies: Body[] };
type Poster = Scene & { copy: "waitlist" | "soon" };
const SCENES: Record<"post" | "portrait" | "story" | "landscape", Scene> = {
  post: {
    top: 0.2, k: 1, sat: 0.565, sun: { x: 0.96, y: 1.04, d: 0.5 },
    bodies: [
      { kind: "mercury", x: 0.66, y: 0.872, d: 0.04 }, { kind: "venus", x: 0.57, y: 0.83, d: 0.066 }, { kind: "earth", x: 0.458, y: 0.803, d: 0.092 },
      { kind: "mars", x: 0.352, y: 0.826, d: 0.058 }, { kind: "jupiter", x: 0.2, y: 0.9, d: 0.19 }, { kind: "saturn", x: 0.05, y: 0.76, d: 0.1 },
    ],
  },
  portrait: {
    top: 0.205, k: 1.05, sat: 0.5, sun: { x: 0.96, y: 1.02, d: 0.62 },
    bodies: [
      { kind: "mercury", x: 0.625, y: 0.868, d: 0.045 }, { kind: "venus", x: 0.53, y: 0.827, d: 0.074 }, { kind: "earth", x: 0.415, y: 0.796, d: 0.104 },
      { kind: "mars", x: 0.3, y: 0.806, d: 0.064 }, { kind: "jupiter", x: 0.19, y: 0.905, d: 0.23 }, { kind: "saturn", x: 0.07, y: 0.72, d: 0.115 },
      { kind: "neptune", x: 0.17, y: 0.6, d: 0.048 },
    ],
  },
  story: {
    top: 0.26, k: 1.1, sat: 0.5, sun: { x: 0.98, y: 0.99, d: 0.86 },
    bodies: [
      { kind: "mercury", x: 0.6, y: 0.835, d: 0.05 }, { kind: "venus", x: 0.5, y: 0.796, d: 0.082 }, { kind: "earth", x: 0.38, y: 0.764, d: 0.118 },
      { kind: "mars", x: 0.25, y: 0.766, d: 0.072 }, { kind: "jupiter", x: 0.2, y: 0.888, d: 0.28 }, { kind: "saturn", x: 0.7, y: 0.655, d: 0.14 },
      { kind: "uranus", x: 0.1, y: 0.665, d: 0.06 },
    ],
  },
  landscape: {
    top: 0.18, k: 1.2, sat: 0.45, sun: { x: 0.975, y: 1.1, d: 0.64 },
    bodies: [
      { kind: "mercury", x: 0.748, y: 0.89, d: 0.038 }, { kind: "venus", x: 0.685, y: 0.868, d: 0.06 }, { kind: "earth", x: 0.61, y: 0.848, d: 0.084 },
      { kind: "mars", x: 0.538, y: 0.86, d: 0.054 }, { kind: "jupiter", x: 0.425, y: 0.9, d: 0.17 }, { kind: "saturn", x: 0.288, y: 0.868, d: 0.1 },
      { kind: "uranus", x: 0.18, y: 0.9, d: 0.058 }, { kind: "neptune", x: 0.105, y: 0.87, d: 0.052 },
    ],
  },
};
const WAITLIST: Partial<Record<Format, Poster>> = {
  "waitlist-post": { ...SCENES.post, copy: "waitlist" }, "waitlist-portrait": { ...SCENES.portrait, copy: "waitlist" },
  "waitlist-story": { ...SCENES.story, copy: "waitlist" }, "waitlist-landscape": { ...SCENES.landscape, copy: "waitlist" },
  "soon-post": { ...SCENES.post, copy: "soon" }, "soon-portrait": { ...SCENES.portrait, copy: "soon" },
  "soon-story": { ...SCENES.story, copy: "soon" }, "soon-landscape": { ...SCENES.landscape, copy: "soon" },
};
// chip = green pixel tag above the headline; eyebrow = small spaced line instead
const POSTER_COPY: Record<Poster["copy"], { lines: string[]; sub: string; chip?: string; eyebrow?: string }> = {
  waitlist: { chip: "COMING SOON", lines: ["JOIN THE", "WAITLIST."], sub: "Kolkata's flagship hackathon. Join the waitlist to be notified when registrations open." },
  soon: { eyebrow: "Kolkata's flagship hackathon", lines: ["COMING", "SOON."], sub: "Builder House 2027 is almost here. Join the waitlist to hear the moment registrations open." },
};

/* Extra sky for the posters: crisp pixel stars, a few cross-shaped bright ones kept clear of the text, and one shooting star. */
function PosterSky({ w, h, top, streak = true, className }: { w: number; h: number; top: number; streak?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext("2d");
    if (!cv || !g) return;
    cv.width = w; cv.height = h;
    const tints = ["255,255,255", "214,228,255", "255,236,196"];
    // small square stars, everywhere above the horizon
    for (let i = 0; i < 150; i++) {
      const x = Math.round(hash(i, 31) * w), y = Math.round(hash(i, 32) * h * 0.8), b = hash(i, 33);
      const sz = b > 0.82 ? 3 : 2;
      g.fillStyle = `rgba(${tints[i % 3]},${(0.28 + b * 0.55).toFixed(2)})`;
      g.fillRect(x, y, sz, sz);
    }
    // bright cross stars, only in the side margins and the band under the header
    const cross = (x: number, y: number, u: number, c: string) => {
      g.fillStyle = `rgba(${c},1)`; g.fillRect(x - u / 2, y - u / 2, u, u);
      g.fillStyle = `rgba(${c},0.7)`; g.fillRect(x - u * 1.5, y - u / 2, u * 3, u); g.fillRect(x - u / 2, y - u * 1.5, u, u * 3);
      g.fillStyle = `rgba(${c},0.3)`; g.fillRect(x - u * 2.5, y - u / 2, u * 5, u); g.fillRect(x - u / 2, y - u * 2.5, u, u * 5);
    };
    const spots: [number, number, number][] = [[0.05, top + 0.14, 4], [0.9, top + 0.05, 4], [0.76, top - 0.085, 2], [0.06, top + 0.42, 2], [0.93, top + 0.3, 2], [0.5, 0.135, 2], [0.18, top + 0.5, 2]];
    spots.forEach(([x, y, u], i) => cross(Math.round(x * w), Math.round(y * h), u, tints[i % 3]));
    if (!streak) return;
    // shooting star: bright head falling down-left, with a stepped tail that thins and fades
    const wide = w > h, u = 4, hx = (wide ? 0.085 : 0.13) * w, hy = (top + (wide ? 0.24 : -0.012)) * h, n = 46; // wide formats: beside the headline, clear of the logo
    for (let i = 0; i < n; i++) {
      const t = i / n, a = Math.pow(1 - t, 1.6);
      if (t > 0.55 && i % 2) continue; // dithered end of the tail
      const x = Math.round((hx + i * u * 1.0) / u) * u, y = Math.round((hy - i * u * 0.42) / u) * u;
      g.fillStyle = `rgba(${t < 0.25 ? "255,255,255" : "196,220,255"},${a.toFixed(2)})`;
      g.fillRect(x, y, u, t < 0.18 ? u * 2 : u);
    }
    cross(Math.round(hx), Math.round(hy + u), u, "255,255,255");
  }, [w, h, top, streak]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

function WaitlistArt({ format }: { format: Format }) {
  const { w, h } = FORMATS[format];
  const c = WAITLIST[format]!;
  const copy = POSTER_COPY[c.copy];
  const sm = Math.min(w, h);
  return (
    <div className="sx sxm sxw" style={{ width: w, height: h, ["--k" as string]: c.k }}>
      <MilkyWay w={w} h={h} className="sxm-milky" />
      <PosterSky w={w} h={h} top={c.top} className="sxw-sky" />
      <div className="sx-sun sxw-sun" style={{ left: c.sun.x * w, top: c.sun.y * h, width: c.sun.d * sm * 1.2 }}><PixelSun cells={Math.round((c.sun.d * sm) / 4)} className="sx-px" /></div>
      {c.bodies.map((b) => (
        <div key={b.kind} className="sx-body sxw-body" style={{ left: b.x * w, top: b.y * h, width: b.d * sm * (b.kind === "saturn" ? 1.9 : 1) }}>
          <PixelPlanet kind={b.kind} cells={Math.max(16, Math.round((b.d * sm) / 3))} speed={0} tilt={b.kind === "saturn" ? -0.32 : 0} light={[0.62, -0.2, 0.76]} className="sx-px" />
        </div>
      ))}
      <Satellite className="sxw-sat" style={{ top: c.sat * h }} />
      <div className="sxw-head">
        <PixelLogo year className="sxw-logo" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="sxw-s1" />
      </div>
      <div className="sxw-text" style={{ top: c.top * h }}>
        {copy.chip
          ? <span className="sxw-chip"><PixelText text={copy.chip} color="#7be05a" className="sxw-chip-t" /></span>
          : <span className="sxw-eyebrow">{copy.eyebrow}</span>}
        <h1 className="sxw-h" aria-label={copy.lines.join(" ")}>
          {copy.lines.map((l) => <PixelText key={l} text={l} color="#ffd94a" className="sxw-h-l" />)}
        </h1>
        <p className="sxw-sub">{copy.sub}</p>
        <span className="sxw-cta">
          {SITE_URL.replace(/^https?:\/\//, "")}
        </span>
      </div>
    </div>
  );
}

/* Partner posters: editorial layout. The headline runs the full width at the top, both logos sit under it,
   and a framed panel below holds a picture, with the partner page address on a tab rising from the panel's
   bottom edge. Two styles:
   partners-*  = "Partner with us" on light paper, with the ridge picture;
   community-* = "Call for community partners"with the hill picture in pixel art.
   m = page margin as a fraction of the width; k = type scale; lines = the headline, one entry per row;
   oy = how many picture rows are cut off the top of the panel. */
const PARTNER_STYLES = {
  paper: { cls: "", ink: "#0b0b0f", s1: "/studio1-logo.svg", label: "Partner with us" },
  night: { cls: " sxp-night", ink: "#ffd94a", s1: "/studio1-logo-dark.svg", label: "Call for community partners" },
};
const PARTNERS: Partial<Record<Format, { style: keyof typeof PARTNER_STYLES; scene: keyof typeof SCENES_T; m: number; k: number; lines: string[]; oy: number }>> = {
  "partners-post": { style: "paper", scene: "ridge", m: 0.056, k: 1, lines: ["PARTNER", "WITH US"], oy: 325 },
  "partners-portrait": { style: "paper", scene: "ridge", m: 0.056, k: 1.04, lines: ["PARTNER", "WITH US"], oy: 215 },
  "partners-story": { style: "paper", scene: "ridge", m: 0.06, k: 1.1, lines: ["PARTNER", "WITH US"], oy: 20 },
  "partners-landscape": { style: "paper", scene: "ridge", m: 0.045, k: 1.2, lines: ["PARTNER WITH US"], oy: 425 },
  "community-post": { style: "night", scene: "hill", m: 0.056, k: 1, lines: ["CALL FOR", "COMMUNITY", "PARTNERS"], oy: 300 },
  "community-portrait": { style: "night", scene: "hill", m: 0.056, k: 1.04, lines: ["CALL FOR", "COMMUNITY", "PARTNERS"], oy: 250 },
  "community-story": { style: "night", scene: "hill", m: 0.06, k: 1.1, lines: ["CALL FOR", "COMMUNITY", "PARTNERS"], oy: 200 },
  "community-landscape": { style: "night", scene: "hill", m: 0.045, k: 1.2, lines: ["CALL FOR", "COMMUNITY PARTNERS"], oy: 400 },
};

function PartnersArt({ format }: { format: Format }) {
  const { w, h } = FORMATS[format];
  const c = PARTNERS[format]!, st = PARTNER_STYLES[c.style], sc = SCENES_T[c.scene];
  const m = Math.round(w * c.m), cw = w - 2 * m;
  // headline: one pixel-font unit sized so the longest row spans the full width
  const u = cw / Math.max(...c.lines.map(textWidth)), lh = 7 * u, lg = 1.5 * u;
  const th = c.lines.length * lh + (c.lines.length - 1) * lg;
  const gap = 30 * c.k, metaH = 42 * c.k;
  const pTop = Math.round(m + th + gap + metaH + gap * 0.8), pw = cw, ph = h - m - pTop;
  const s = pw / sc.w; // the picture fills the panel's width
  return (
    <div className={`sx sxp${st.cls}`} style={{ width: w, height: h, ["--k" as string]: c.k }}>
      <h1 className="sxp-h" aria-label={st.label} style={{ left: m, top: m, gap: lg }}>
        {c.lines.map((l) => <span key={l} style={{ height: lh, width: textWidth(l) * u }}><PixelText text={l} color={st.ink} className="sxp-h-l" /></span>)}
      </h1>
      <div className="sxp-meta" style={{ left: m, width: cw, top: m + th + gap, height: metaH }}>
        <PixelLogo year className="sxp-logo" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={st.s1} alt="Studio1" className="sxp-s1" />
      </div>
      <div className="sxp-panel" style={{ left: m, top: pTop, width: pw, height: ph, background: sc.bg }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sc.src} alt="" className="sxp-pic" style={{ width: pw, top: -c.oy * s }} />
        <span className="sxw-cta sxp-cta">{SITE_URL.replace(/^https?:\/\//, "")}/partner</span>
      </div>
    </div>
  );
}

/* Teasers: a paused game screen over a picture. The headline says coming soon and one line at the bottom hints at what it is. Two pictures, both in public/socials-art:
   ridge = an explorer on a rocky ridge facing a planet's horizon at dusk (pixel art, text centred);
   field = a lone figure in a field of grass under a huge planet (text in the dark sky on the left).
   s = picture scale (0 = fit the width); oy = how many picture rows are cut off the top; top = where the HUD
   starts, as a fraction of the height; k = type scale; side = picture on the right, text in a column on the left. */
type SkyPlanet = { kind: "saturn" | "mars" | "neptune" | "jupiter"; x: number; y: number; d: number };
const SCENES_T = {
  ridge: { src: "/socials-art/teaser-scene.png", w: 736, h: 1096, bg: "#10101a", end: "#0a0b12", lines: ["COMING SOON"], left: false, planets: [] as SkyPlanet[] },
  field: { src: "/socials-art/teaser-field.jpg", w: 736, h: 1308, bg: "#000000", end: "#020503", lines: ["COMING", "SOON"], left: true,
    // small planets in the dark sky; x / y / d are in picture pixels, so they keep their place on every size
    planets: [{ kind: "saturn", x: 150, y: 650, d: 96 }, { kind: "mars", x: 318, y: 778, d: 34 }, { kind: "neptune", x: 62, y: 812, d: 26 }, { kind: "jupiter", x: 262, y: 560, d: 22 }] as SkyPlanet[] },
  // pixel-art version of a photo: a walker on a grassy hill above the Earth (only used by the community partners poster)
  hill: { src: "/socials-art/community-hill.png", w: 736, h: 1312, bg: "#08090a", end: "#020503", lines: [] as string[], left: false, planets: [] as SkyPlanet[] },
};
const TEASER: Partial<Record<Format, { scene: keyof typeof SCENES_T; top: number; k: number; s: number; oy: number; side?: boolean }>> = {
  "teaser-post": { scene: "ridge", top: 0.155, k: 0.92, s: 0, oy: 100 },
  "teaser-portrait": { scene: "ridge", top: 0.15, k: 1.02, s: 0, oy: 40 },
  "teaser-story": { scene: "ridge", top: 0.13, k: 1.12, s: 1920 / 1096, oy: 0 },
  "teaser-landscape": { scene: "ridge", top: 0.3, k: 1.2, s: 1.2, oy: 130, side: true },
  "teaser2-post": { scene: "field", top: 0.17, k: 0.9, s: 0, oy: 330 },
  "teaser2-portrait": { scene: "field", top: 0.17, k: 1, s: 0, oy: 215 },
  "teaser2-story": { scene: "field", top: 0.16, k: 1.15, s: 0, oy: 0 },
  "teaser2-landscape": { scene: "field", top: 0.27, k: 1.2, s: 1.05, oy: 190, side: true },
};

function TeaserArt({ format }: { format: Format }) {
  const { w, h } = FORMATS[format];
  const c = TEASER[format]!, sc = SCENES_T[c.scene];
  const s = c.s || w / sc.w, iw = sc.w * s;
  const left = sc.left || c.side;
  return (
    <div className={`sx sxw sxt${c.side ? " sxt-side" : ""}${left ? " sxt-left" : ""}`} style={{ width: w, height: h, background: sc.bg, ["--k" as string]: c.k, ["--end" as string]: sc.end }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={sc.src} alt="" className="sxt-scene" style={{ width: iw, left: c.side ? w - iw : (w - iw) / 2, top: -c.oy * s }} />
      {sc.planets.map((pl) => (
        <div key={pl.kind} className="sx-body sxt-planet" style={{ left: (c.side ? w - iw : (w - iw) / 2) + pl.x * s, top: (pl.y - c.oy) * s, width: pl.d * s }}>
          <PixelPlanet kind={pl.kind} cells={Math.max(12, Math.round((pl.d * s) / 3))} speed={0} tilt={pl.kind === "saturn" ? -0.3 : 0} light={[0.7, -0.3, 0.6]} className="sx-px" />
        </div>
      ))}
      <div className="sxt-fade" />
      <div className="sxw-head">
        <PixelLogo year className="sxw-logo" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="sxw-s1" />
      </div>
      <div className="sxw-text sxt-hud" style={{ top: c.top * h }}>
        <h1 className="sxt-h" aria-label="Coming soon">{sc.lines.map((l) => <PixelText key={l} text={l} color="#ffd94a" className={sc.lines.length > 1 ? "sxt-h-l sxt-h-big" : "sxt-h-l"} />)}</h1>
      </div>
      <div className="sxt-foot">
        <PixelText text="SOMETHING IS LANDING IN KOLKATA" color="#ffffff" className="sxt-line" />
        <span className="sxt-url">{SITE_URL.replace(/^https?:\/\//, "")}</span>
      </div>
    </div>
  );
}

export default function SocialArt({ format }: { format: Format }) {
  if (PARTNERS[format]) return <PartnersArt format={format} />;
  if (TEASER[format]) return <TeaserArt format={format} />;
  if (WAITLIST[format]) return <WaitlistArt format={format} />;
  if (MINIMAL[format]) return <MinimalArt format={format} />;
  const { w, h } = FORMATS[format];
  const L = LAYOUTS[format]!;
  const s = Math.min(w, h);
  const wide = w / h > 2;
  const t = L.text;
  return (
    <div className={`sx sx-${format}`} style={{ width: w, height: h }}>
      <MilkyWay w={w} h={h} className="sxm-milky" />
      <div className="sx-sun" style={{ left: L.sun.x * w, top: L.sun.y * h, width: L.sun.d * s * 1.2 }}><PixelSun cells={Math.round((L.sun.d * s) / 4)} className="sx-px" /></div>
      {L.bodies.map((b) => (
        <div key={b.kind} className="sx-body" style={{ left: b.x * w, top: b.y * h, width: b.d * s * (b.kind === "saturn" ? 1.9 : 1) }}>
          <PixelPlanet kind={b.kind} cells={Math.max(16, Math.round((b.d * s) / 3))} speed={0} tilt={b.kind === "saturn" ? -0.32 : 0} className="sx-px" />
        </div>
      ))}
      <div
        className={`sx-text sx-${t.align}`}
        style={{ width: t.w * w, top: t.y * h, ...(t.align === "right" ? { right: (1 - t.x) * w } : t.align === "center" ? { left: t.x * w - (t.w * w) / 2 } : { left: t.x * w }) }}
      >
                  <>
                      {format === "email-banner" ? <PixelLogo variant="stacked" className="sx-logo" /> : wide ? <PixelLogo year className="sx-logo-inline" /> : <PixelLogo variant="stacked" className="sx-logo" />}
          {format !== "email-banner" && <span className="sx-line">Kolkata&apos;s flagship hackathon</span>}
        </>
        {format !== "email-banner" && <span className="sx-by">
          <span className="sx-by-l">Organized by</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/studio1-logo-dark.svg" alt="Studio1" />
        </span>}
      </div>
      <span className="sx-mark" style={{ fontSize: Math.round(s * 0.022) }} />
    </div>
  );
}
