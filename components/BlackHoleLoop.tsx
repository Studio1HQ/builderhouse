"use client";

import { useEffect, useRef } from "react";

/**
 * Button-sized pixel space scene: stars and two tiny planets spiral endlessly
 * into a black hole with a glowing accretion ring, then re-emerge at the edge (a loop).
 */
const CELL = 2; // css px per art pixel

export default function BlackHoleLoop({ className, fast = false }: { className?: string; fast?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const speed = useRef(1);
  speed.current = fast ? 2.4 : 1;
  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    let W = 0, H = 0;
    const size = () => {
      const r = cv.getBoundingClientRect();
      W = Math.max(8, Math.round(r.width / CELL)); H = Math.max(8, Math.round(r.height / CELL));
      cv.width = W; cv.height = H;
    };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    const rnd = (i: number) => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
    const stars = Array.from({ length: 46 }, (_, i) => ({ a: rnd(i) * 6.283, r: 0.15 + rnd(i + 99) * 1.1, tw: rnd(i + 7) }));
    const planets = [
      { a: 0.6, r: 0.9, c: ["#ff9a5a", "#c2551f"], s: 2 },
      { a: 3.4, r: 1.05, c: ["#7fd0ff", "#2d6fd1"], s: 2 },
    ];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / 30) return;
      const dt = reduce ? 0 : Math.min(0.06, (now - last) / 1000 || 0.03) * speed.current;
      last = now;
      const cx = Math.round(W * 0.13), cy = Math.round(H / 2), R = W * 0.9; // hole sits behind the left of the label
      g.fillStyle = "#05060c"; g.fillRect(0, 0, W, H);
      const put = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < W && y < H) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } };
      // stars spiral inward, faster near the hole; respawn at the rim
      for (const s of stars) {
        s.r -= dt * 0.08 / Math.max(0.12, s.r);
        s.a += dt * 0.6 / Math.max(0.15, s.r);
        if (s.r < 0.05) { s.r = 1.2; s.a = Math.random() * 6.283; }
        const x = Math.round(cx + Math.cos(s.a) * s.r * R), y = Math.round(cy + Math.sin(s.a) * s.r * R * 0.32);
        const v = s.r < 0.25 ? "#ffd9a8" : s.tw > 0.8 ? "#e9f1ff" : s.tw > 0.45 ? "#8f9bbd" : "#4a5370";
        put(x, y, v);
      }
      for (const p of planets) {
        p.r -= dt * 0.05 / Math.max(0.2, p.r);
        p.a += dt * 0.35 / Math.max(0.2, p.r);
        if (p.r < 0.08) { p.r = 1.15; p.a = Math.random() * 6.283; }
        const x = Math.round(cx + Math.cos(p.a) * p.r * R), y = Math.round(cy + Math.sin(p.a) * p.r * R * 0.32);
        const s = p.r < 0.3 ? 1 : p.s;
        for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) put(x + dx, y + dy, dx + dy === 0 ? p.c[0] : p.c[1]);
      }
      // accretion ring (tilted ellipse) + event horizon
      const t = now / 1000;
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * 6.283 + t * 1.2 * speed.current;
        const x = Math.round(cx + Math.cos(a) * 9), y = Math.round(cy + Math.sin(a) * 3);
        put(x, y, i % 3 === 0 ? "#ffcf7a" : i % 3 === 1 ? "#ff8a3d" : "#9b6bff");
      }
      for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) if ((x / 5.2) ** 2 + (y / 4.2) ** 2 <= 1) put(cx + x, cy + y, "#000000");
      for (let i = 0; i < 60; i++) { // front half of the ring passes over the hole
        const a = (i / 60) * Math.PI + t * 1.2 * speed.current * 0;
        const x = Math.round(cx + Math.cos(a) * 9), y = Math.round(cy + Math.sin(a) * 3);
        if (y >= cy) put(x, y, i % 2 ? "#ffcf7a" : "#ff8a3d");
      }
      if (reduce) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
