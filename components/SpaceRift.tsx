"use client";

import { useEffect, useRef } from "react";

/**
 * A hole torn in the card: inside, deep space streams toward the viewer (warp starfield
 * with a faint nebula at the vanishing point); the edge crumbles into pixel debris,
 * as if space is eating through the page.
 */
const CELL = 4; // css px per art pixel
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export default function SpaceRift({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    let W = 0, H = 0;
    let mask = new Float32Array(0); // <1 inside the hole
    let debris: { x: number; y: number; c: string }[] = [];

    const build = () => {
      const r = cv.getBoundingClientRect();
      W = Math.max(8, Math.round(r.width / CELL)); H = Math.max(8, Math.round(r.height / CELL));
      cv.width = W; cv.height = H;
      mask = new Float32Array(W * H);
      debris = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        // a vertical tear running the full height: space to the right of a ragged edge
        const xn = (x + 0.5) / W;
        const edge = 0.1 + (noise(0.3, y / 5) * 0.6 + noise(4.7, y / 1.8) * 0.4 - 0.5) * 0.16;
        const f = 1 + (edge - xn) * 7 + (noise(x / 2.5, y / 2.5) - 0.5) * 0.5;
        mask[y * W + x] = f;
        const h = hash(x * 3.1, y * 7.7);
        // crumbs outside the hole: dark space flecks + a few blue sparks, thinning with distance
        if (f >= 1 && f < 1.5 && h < (1.5 - f) * 0.9) debris.push({ x, y, c: h < 0.07 ? "#5bc0ff" : h < 0.14 ? "#1a7fe8" : "#0a0b14" });
      }
    };

    const STARS = Array.from({ length: 220 }, (_, i) => ({ x: hash(i, 1) * 2 - 1, y: hash(i, 2) * 2 - 1, z: hash(i, 3) }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    const ro = new ResizeObserver(build);
    ro.observe(cv);
    build();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || now - last < 1000 / 24) return;
      const dt = Math.min(0.1, (now - last) / 1000 || 0.04);
      last = now;
      const t = now / 1000;
      const img = g.createImageData(W, H);
      const d = img.data;
      const cx = W * 0.58, cy = H / 2;
      // deep space + nebula glow at the vanishing point (ordered dither)
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, f = mask[i];
        if (f >= 1) continue;
        const r = Math.hypot((x - cx) / W, (y - cy) / H);
        const b = hash(x * 1.7, y * 2.3);
        const swirl = Math.sin(Math.atan2(y - cy, x - cx) * 2 + r * 18 - t * 0.6) * 0.5 + 0.5;
        const glow = Math.max(0, 0.34 - r) * 2.4 * (0.6 + swirl * 0.4);
        let R = 4, G = 5, B = 12;
        if (glow > b * 0.9) { R = 38; G = 26; B = 92; }
        if (glow > 0.45 + b * 0.5) { R = 70; G = 60; B = 170; }
        if (f > 0.9 && hash(x, y + 9) < (f - 0.9) * 6) { R = 10; G = 12; B = 26; } // ragged inner lip
        const o = i * 4; d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255;
      }
      // warp stars streaming toward the viewer
      for (const s of STARS) {
        s.z -= dt * (reduce ? 0 : 0.22);
        if (s.z <= 0.02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
        const k = 0.18 / s.z;
        const sx = Math.round(cx + s.x * k * W * 0.5), sy = Math.round(cy + s.y * k * H * 0.5);
        if (sx < 0 || sy < 0 || sx >= W || sy >= H || mask[sy * W + sx] >= 1) continue;
        const v = Math.min(255, Math.round(90 + (1 - s.z) * 200));
        const o = (sy * W + sx) * 4; d[o] = v; d[o + 1] = v; d[o + 2] = Math.min(255, v + 20); d[o + 3] = 255;
        if (s.z < 0.35) { // short trail toward the centre for near stars
          const tx = Math.round(sx - Math.sign(sx - cx)), ty = Math.round(sy - Math.sign(sy - cy));
          if (tx >= 0 && ty >= 0 && tx < W && ty < H && mask[ty * W + tx] < 1) { const q = (ty * W + tx) * 4; d[q] = 120; d[q + 1] = 150; d[q + 2] = 255; d[q + 3] = 255; }
        }
      }
      g.putImageData(img, 0, 0);
      for (const p of debris) { g.fillStyle = p.c; g.fillRect(p.x, p.y, 1, 1); }
      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
