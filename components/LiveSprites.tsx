"use client";

import { useEffect, useRef } from "react";
import { ASTRO_DATA, SAT_DATA } from "@/components/Sprites";

type Px = { x: number; y: number; c: string };
type FX = (px: Px, t: number, i: number) => string;

/** Draws a pixel sprite to a canvas every frame, letting `fx` recolour pixels (glints, blinks, sparkle). */
function LiveSprite({ data, fx, className, label, fps = 14 }: { data: { W: number; H: number; px: Px[] }; fx: FX; className?: string; label?: string; fps?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d")!;
    cv.width = data.W; cv.height = data.H;
    const draw = (t: number) => {
      g.clearRect(0, 0, data.W, data.H);
      data.px.forEach((p, i) => { g.fillStyle = fx(p, t, i); g.fillRect(p.x, p.y, 1, 1); });
    };
    draw(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, last = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); });
    io.observe(cv);
    const loop = (ms: number) => {
      raf = 0;
      if (!visible) return;
      raf = requestAnimationFrame(loop);
      if (ms - last < 1000 / fps) return;
      last = ms;
      draw(ms / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [data, fx, fps]);
  return <canvas ref={ref} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

/* ---------- astronaut: visor reflection sweep, blinking pack lights, chest pulse ---------- */
const VISOR = new Set(["#22405f", "#1b3552", "#14263b", "#8ecde0", "#4f7fa6"]);
const astroFx: FX = (p, t) => {
  if (VISOR.has(p.c) && p.c !== "#14263b") {
    const band = (((p.x - p.y) * 1 + t * 14) % 34 + 34) % 34;
    if (band < 2) return "#d6f3fd";
    if (band < 4) return "#8ecde0";
    if (p.c === "#8ecde0") return t % 4 < 2 ? "#8ecde0" : "#6fb3d3";
    return p.c;
  }
  if (p.x === 5 && p.y === 18) return Math.floor(t * 2) % 2 ? "#e5484d" : "#5a1c1f";
  if (p.x === 5 && p.y === 20) return Math.floor(t * 2 + 1) % 2 ? "#7be05a" : "#244a1c";
  if (p.c === "#f3e3b5" && p.y >= 24 && p.y <= 27 && p.x >= 13 && p.x <= 17) return Math.sin(t * 3) > 0.3 ? "#ffffff" : "#f3e3b5";
  return p.c;
};

/* ---------- satellite: glint sweeping the solar panels, foil sparkle, antenna blink ---------- */
const PANEL = new Set(["#173c4b", "#245a6c", "#357b8c", "#4f9ca7", "#7cc3c4"]);
const FOIL = new Set(["#6e4f17", "#a37a27", "#d2a443", "#efc96a", "#fde49a"]);
const satFx: FX = (p, t, i) => {
  if (PANEL.has(p.c)) {
    const band = (((p.x + p.y * 0.6) - t * 26) % 60 + 60) % 60;
    if (band < 2) return "#e6fbfb";
    if (band < 5) return "#9fe0df";
    return p.c;
  }
  if (FOIL.has(p.c)) {
    const tw = Math.sin(t * 5 + i * 12.9898) * 43758.5453;
    if (tw - Math.floor(tw) > 0.985) return "#fff6c9";
    return p.c;
  }
  if (p.c === "#ff6b5a") return Math.floor(t * 2.5) % 2 ? "#ff6b5a" : "#5a1c1f";
  return p.c;
};

export function LiveAstronaut({ className }: { className?: string }) {
  return <LiveSprite data={ASTRO_DATA} fx={astroFx} className={className} label="Astronaut" />;
}
export function LiveSatellite({ className }: { className?: string }) {
  return <LiveSprite data={SAT_DATA} fx={satFx} className={className} />;
}
