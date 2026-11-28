"use client";

import { useEffect, useRef } from "react";

/**
 * The whole card is a hole punched out of the sky: a rounded/oval cut-out whose
 * edges crumble into pixel debris on every side. Through it: deep space with a
 * Milky Way band and twinkling stars (the black hole sprite sits on top in the DOM).
 */
const CELL = 3; // css px per art pixel
const PAD = 6;  // art pixels of debris allowed outside the card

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
    let base: ImageData | null = null; // static space (mask + milky way), rebuilt on resize
    let stars: { x: number; y: number; p: number; c: number[]; m: number }[] = [];

    const build = () => {
      const r = cv.getBoundingClientRect();
      W = Math.max(16, Math.round(r.width / CELL)); H = Math.max(16, Math.round(r.height / CELL));
      cv.width = W; cv.height = H;
      base = g.createImageData(W, H);
      const d = base.data;
      stars = [];
      const iw = W - PAD * 2, ih = H - PAD * 2;
      const edge = 2 / Math.min(iw, ih); // one art pixel, in shape units
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        // rounded-rect / oval cut-out covering the whole card, ragged on every side
        const dx = (x + 0.5 - W / 2) / (iw / 2), dy = (y + 0.5 - H / 2) / (ih / 2);
        const shape = (Math.abs(dx) ** 6 + Math.abs(dy) ** 6) ** (1 / 6);
        const n = noise(x / 5, y / 5) * 0.6 + noise(x / 1.8, y / 1.8) * 0.4;
        const f = shape + (n - 0.5) * edge * 7;
        const o = (y * W + x) * 4, h = hash(x * 3.1, y * 7.7);
        if (f >= 1) {
          // debris outside the hole, thinning with distance
          const out = (f - 1) / edge;
          if (out < 5 && h < (5 - out) * 0.1) {
            const c = h < 0.04 ? [91, 192, 255] : h < 0.09 ? [26, 127, 232] : [6, 7, 14];
            d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
          }
          continue;
        }
        const lip = (1 - f) / edge; // distance inside the cut, in art pixels
        // Milky Way: a soft diagonal band with dust lanes
        const bx = x / W, by = y / H;
        const band = by - (0.95 - bx * 0.85);
        const side = H > W ? Math.min(1, Math.max(0, (by - 0.55) / 0.15)) : Math.min(1, Math.max(0, (bx - 0.42) / 0.2)); // keep the text side dark and readable
        const core = Math.exp(-(band * band) / 0.012) * side * side;
        const dust = noise(x / 7, y / 7) * 0.7 + noise(x / 2.5, y / 2.5) * 0.3;
        const glow = core * (0.55 + dust * 0.6) - (Math.abs(band) < 0.03 ? 0.25 * dust : 0);
        let R = 3, G = 4, B = 10;
        if (glow > 0.18 + h * 0.25) { R = 26; G = 22; B = 58; }
        if (glow > 0.45 + h * 0.25) { R = 58; G = 50; B = 112; }
        if (glow > 0.75 + h * 0.2) { R = 120; G = 110; B = 170; }
        // engraved lip: shadowed inner wall, lit along the bottom edge
        if (lip < 4) { R = Math.round(R * 0.35); G = Math.round(G * 0.35); B = Math.round(B * 0.45); }
        if (lip < 1.5 && dy > 0.2 && h < 0.6) { R = 30; G = 48; B = 88; }
        d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255;
        // star field: denser inside the Milky Way
        if (lip > 5 && hash(x * 9.3, y * 4.1) < 0.006 + core * 0.035) {
          const t = hash(x, y * 3);
          stars.push({ x, y, p: hash(y, x) * 6.283, c: t > 0.93 ? [255, 236, 210] : t > 0.7 ? [200, 220, 255] : [255, 255, 255], m: t > 0.97 ? 1 : 0.25 + t * 0.55 });
        }
      }
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    const ro = new ResizeObserver(build);
    ro.observe(cv);
    build();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !base || now - last < 1000 / 12) return;
      last = now;
      const t = now / 1000;
      g.putImageData(base, 0, 0);
      for (const s of stars) {
        const a = s.m * (reduce ? 1 : 0.75 + Math.sin(t * 1.3 + s.p) * 0.25);
        g.fillStyle = `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${a.toFixed(2)})`;
        g.fillRect(s.x, s.y, 1, 1);
        if (s.m === 1) { // rare bright star: faint 4-point glint
          g.fillStyle = `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${(a * 0.35).toFixed(2)})`;
          g.fillRect(s.x - 1, s.y, 1, 1); g.fillRect(s.x + 1, s.y, 1, 1); g.fillRect(s.x, s.y - 1, 1, 1); g.fillRect(s.x, s.y + 1, 1, 1);
        }
      }
      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
