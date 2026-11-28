"use client";

import { useEffect, useRef } from "react";
import PixelLogo, { textRuns, textWidth } from "@/components/PixelLogo";
import PixelPlanet from "@/components/PixelPlanet";
import PixelStars from "@/components/PixelStars";

/**
 * Social media artwork (rendered at exact pixel sizes by scripts/render-socials.mjs).
 * Original pixel solar system: a textured sun in the corner, planets curving away from it,
 * and the Builder House lockup with "coming soon" messaging.
 */
import { FORMATS, type Format } from "@/lib/socials";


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
  prize: {
    sun: { x: 1.02, y: -0.02, d: 0.86 },
    bodies: [
      { kind: "mercury", x: 0.6, y: 0.13, d: 0.05 }, { kind: "venus", x: 0.49, y: 0.19, d: 0.085 },
      { kind: "earth", x: 0.355, y: 0.26, d: 0.115 }, { kind: "mars", x: 0.235, y: 0.355, d: 0.075 },
      { kind: "jupiter", x: 0.13, y: 0.6, d: 0.24 }, { kind: "saturn", x: 0.2, y: 0.88, d: 0.22 },
    ],
    text: { x: 0.94, y: 0.56, w: 0.56, align: "right" },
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
function PixelSun({ cells = 120, className }: { cells?: number; className?: string }) {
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
      // plasma: layered noise + granulation, brighter centre, hot rim
      const n = noise(x / 9, y / 9) * 0.5 + noise(x / 4, y / 4) * 0.3 + noise(x / 1.6, y / 1.6) * 0.2;
      const flare = Math.abs(Math.sin(noise(x / 14 + 7, y / 14) * 9)) < 0.12 ? -0.25 : 0; // dark filament lines
      let v = 0.35 + (1 - r * r) * 0.35 + (n - 0.5) * 0.55 + flare;
      if (r > 0.93) v = 0.88; // bright limb ring
      v += (b - 0.5) * 0.12;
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

/* drifting dust (dithered, beige) sweeping in from a corner */
function Dust({ className, seed = 1 }: { className?: string; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext("2d");
    if (!cv || !g) return;
    const W = 180, H = 180;
    cv.width = W; cv.height = H;
    const img = g.createImageData(W, H), d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const nx = x / W, ny = y / H;
      // a curved band rising from the bottom-right corner
      const band = Math.abs((1 - nx) * 0.9 - (1 - ny) * 0.55 - 0.18 + Math.sin(nx * 5 + seed) * 0.05);
      const n = noise(x / 8 + seed * 10, y / 8) * 0.6 + noise(x / 2.5, y / 2.5 + seed) * 0.4;
      const v = Math.max(0, 1 - band / 0.22) * (0.35 + n * 0.9) * Math.min(1, (nx + ny) * 0.9);
      const b = BAYER[(y & 3) * 4 + (x & 3)];
      if (v > 0.25 + b * 0.55) {
        const o = (y * W + x) * 4, warm = v > 0.75;
        d[o] = warm ? 236 : 200; d[o + 1] = warm ? 220 : 186; d[o + 2] = warm ? 196 : 164; d[o + 3] = Math.round(Math.min(1, v) * 255);
      }
    }
    g.putImageData(img, 0, 0);
  }, [seed]);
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
      <div className="sx-stars sxm-stars"><PixelStars density={0.5} /></div>
      <div className="sxm-caption">
        {m.lines.map((l) => <PixelText key={l} text={l} color="#ffd94a" className="sxm-line" />)}
      </div>
      <div className="sx-body sxm-planet" style={{ left: w / 2, top: m.cy * h, width: m.d * s * (m.kind === "saturn" ? 1.9 : 1) }}>
        <PixelPlanet kind={m.kind} cells={m.kind === "earth" ? 150 : 140} speed={0} tilt={m.kind === "saturn" ? -0.3 : 0} viewLat={m.kind === "earth" ? 18 : 0} startLon={20} light={[-0.45, 0.6, 0.66]} className="sx-px" />
      </div>
      <Dust className="sxm-dust" seed={m.kind.length} />
      <Sparkle className="sxm-spark" />
      <div className="sxm-foot">
        <PixelLogo year className="sxm-logo" />
        <span className="sxm-soon">Coming soon</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="sxm-s1" />
      </div>
    </div>
  );
}

export default function SocialArt({ format }: { format: Format }) {
  if (MINIMAL[format]) return <MinimalArt format={format} />;
  const { w, h } = FORMATS[format];
  const L = LAYOUTS[format]!;
  const s = Math.min(w, h);
  const wide = w / h > 2;
  const t = L.text;
  return (
    <div className={`sx sx-${format}`} style={{ width: w, height: h }}>
      <div className="sx-stars"><PixelStars density={1.3} /></div>
      <div className="sx-sun" style={{ left: L.sun.x * w, top: L.sun.y * h, width: L.sun.d * s * 1.2 }}><PixelSun className="sx-px" /></div>
      {L.bodies.map((b) => (
        <div key={b.kind} className="sx-body" style={{ left: b.x * w, top: b.y * h, width: b.d * s * (b.kind === "saturn" ? 1.9 : 1) }}>
          <PixelPlanet kind={b.kind} cells={b.d > 0.2 ? 64 : 36} speed={0} tilt={b.kind === "saturn" ? -0.32 : 0} className="sx-px" />
        </div>
      ))}
      <div
        className={`sx-text sx-${t.align}`}
        style={{ width: t.w * w, top: t.y * h, ...(t.align === "right" ? { right: (1 - t.x) * w } : t.align === "center" ? { left: t.x * w - (t.w * w) / 2 } : { left: t.x * w }) }}
      >
        {format === "prize" ? (
          <>
            <PixelText text="PRIZE POOL" color="#7be05a" className="sx-kicker" />
            <span className="sx-amount">₹1,00,000+</span>
            <span className="sx-line">In credits, goodies, swag, certificates and prizes.</span>
            <PixelLogo year className="sx-logo-inline" />
          </>
        ) : (
          <>
            <span className="sx-chip"><PixelText text="COMING SOON" color="#7be05a" className="sx-chip-t" /></span>
            {wide ? <PixelLogo year className="sx-logo-inline" /> : <PixelLogo variant="stacked" className="sx-logo" />}
            <span className="sx-line">Kolkata&apos;s flagship hackathon</span>
            {!wide && (
              <span className="sx-stats">
                <span><b>48h</b><i>Online sprint</i></span>
                <span><b>12h</b><i>Offline finale</i></span>
                <span><b>₹1L+</b><i>Prize pool</i></span>
              </span>
            )}
          </>
        )}
        <span className="sx-by">
          <span>Presented by</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/studio1-logo-dark.svg" alt="Studio1" />
        </span>
      </div>
      <span className="sx-mark" style={{ fontSize: Math.round(s * 0.022) }} />
    </div>
  );
}
