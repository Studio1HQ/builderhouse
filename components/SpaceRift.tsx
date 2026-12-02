"use client";

import { useEffect, useRef } from "react";

/**
 * The launch-updates card as a hole engraved into the sky.
 *  - pixel layer: a ragged, pitch-black cut-out with a shadowed inner wall and a faint Milky Way;
 *  - fine layer (device pixels): realistic stars, shooting stars and a black hole
 *    (lensed halo, photon ring, Doppler-bright accretion disk).
 * Listens for the `bh-absorb` window event (detail: { x, y } in viewport px) and
 * pulls a little envelope from that point into the black hole.
 */
const CELL = 3;  // css px per art pixel (edge + Milky Way)
const PAD = 8;   // art pixels of crumble allowed outside the card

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

const MAIL = [
  ".KKKKKKKKKKKK.",
  "KGWWWWWWWWWWGK",
  "KWGGWWWWWWGGWK",
  "KWWWGGWWGGWWWK",
  "KWWWWWGGWWWWWK",
  "KWWWGWWWWGWWLK",
  "KWGWWWWWWWWGLK",
  "KGWWWWWWWLLLGK",
  ".KKKKKKKKKKKK.",
];
const MAIL_PAL: Record<string, string> = { K: "#0b0d14", W: "#ffffff", G: "#a3a8b3", L: "#e4e7ec" };

type Star = { x: number; y: number; r: number; a: number; p: number; glow: boolean; tint: string };
type Shoot = { x: number; y: number; vx: number; vy: number; life: number; max: number };
type Mail = { x0: number; y0: number; cx: number; cy: number; t: number };

export default function SpaceRift({ className }: { className?: string }) {
  const pixRef = useRef<HTMLCanvasElement>(null);
  const fineRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const pix = pixRef.current, fine = fineRef.current;
    const pg = pix?.getContext("2d"), fg = fine?.getContext("2d");
    if (!pix || !fine || !pg || !fg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- pixel layer: engraved cut-out (static, rebuilt on resize) ---------- */
    const buildPixel = () => {
      const r = pix.getBoundingClientRect();
      const W = Math.max(16, Math.round(r.width / CELL)), H = Math.max(16, Math.round(r.height / CELL));
      pix.width = W; pix.height = H;
      const img = pg.createImageData(W, H), d = img.data;
      const iw = W - PAD * 2, ih = H - PAD * 2, edge = 2 / Math.min(iw, ih);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dx = (x + 0.5 - W / 2) / (iw / 2), dy = (y + 0.5 - H / 2) / (ih / 2);
        const shape = (Math.abs(dx) ** 6 + Math.abs(dy) ** 6) ** (1 / 6);
        const n = noise(x / 5, y / 5) * 0.6 + noise(x / 1.8, y / 1.8) * 0.4;
        const f = shape + (n - 0.5) * edge * 7;
        const o = (y * W + x) * 4, hh = hash(x * 3.1, y * 7.7);
        if (f >= 1) {
          const out = (f - 1) / edge; // crumbs: black only, thinning with distance
          if (out < 4 && hh < (4 - out) * 0.11) { d[o] = 2; d[o + 1] = 3; d[o + 2] = 6; d[o + 3] = 255; }
          continue;
        }
        const lip = (1 - f) / edge;
        // Milky Way band, kept away from the text side
        const bx = x / W, by = y / H;
        const side = H > W ? Math.min(1, Math.max(0, (by - 0.55) / 0.15)) : Math.min(1, Math.max(0, (bx - 0.45) / 0.2));
        const band = by - (0.95 - bx * 0.85);
        const core = Math.exp(-(band * band) / 0.014) * side * side;
        const dust = noise(x / 7, y / 7) * 0.7 + noise(x / 2.5, y / 2.5) * 0.3;
        const glow = core * (0.5 + dust * 0.55);
        let R = 2, G = 3, B = 7;
        if (glow > 0.2 + hh * 0.25) { R = 18; G = 16; B = 40; }
        if (glow > 0.45 + hh * 0.25) { R = 38; G = 34; B = 76; }
        if (glow > 0.75 + hh * 0.2) { R = 70; G = 64; B = 112; }
        // engraved inner wall: deep shadow under the top lip, fading in
        const wall = Math.max(0, 1 - lip / (dy < 0 ? 10 : 5));
        R = Math.round(R * (1 - wall)); G = Math.round(G * (1 - wall)); B = Math.round(B * (1 - wall));
        d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255;
      }
      pg.putImageData(img, 0, 0);
    };

    /* ---------- fine layer ---------- */
    let w = 0, h = 0, dpr = 1;
    let stars: Star[] = [];
    const shoots: Shoot[] = [];
    let mail: Mail | null = null;
    let flare = 0, nextShoot = 1.5;
    const buildFine = () => {
      const r = fine.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      fine.width = Math.round(w * dpr); fine.height = Math.round(h * dpr);
      const n = Math.round((w * h) / 2600);
      stars = Array.from({ length: n }, (_, i) => {
        const t = hash(i, 3.3);
        return {
          x: hash(i, 1.1) * w, y: hash(i, 2.2) * h,
          r: t > 0.985 ? 1.4 : t > 0.9 ? 0.9 : 0.55,
          a: 0.25 + hash(i, 4.4) * 0.6, p: hash(i, 5.5) * 6.283, glow: t > 0.985,
          tint: t > 0.95 ? "255,236,214" : t > 0.75 ? "205,222,255" : "255,255,255",
        };
      });
    };
    // portrait or narrow (phones, tablets): the hole sits in its own space at the bottom, below the form
    const hole = () => (h > w || w < 900 ? { x: w * 0.5, y: h - Math.min(110, h * 0.14), r: Math.min(w * 0.13, 44) } : w < 1200 ? { x: w * 0.78, y: h * 0.5, r: Math.min(w, h) * 0.12 } : { x: w * 0.72, y: h * 0.5, r: Math.min(w, h) * 0.14 });

    const bhCv = document.createElement("canvas");
    const BH_PX = 4; // css px per black-hole pixel (chunky, like the rest of the pixel art)
    const drawBlackHole = (t: number, fg: CanvasRenderingContext2D) => {
      const { x, y, r } = hole();
      const boost = 1 + flare * 0.8;
      fg.save();
      fg.translate(x, y);
      // soft glow
      const halo = fg.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 3.2);
      halo.addColorStop(0, `rgba(255,170,90,${0.22 * boost})`);
      halo.addColorStop(0.4, `rgba(180,80,60,${0.08 * boost})`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      fg.fillStyle = halo; fg.beginPath(); fg.arc(0, 0, r * 3.2, 0, Math.PI * 2); fg.fill();
      // accretion disk: tilted elliptical rings with rotating streaks
      const rings = 26;
      const disk = (front: boolean) => {
        for (let i = 0; i < rings; i++) {
          const k = i / (rings - 1); // 0 inner → 1 outer
          const rx = r * (1.35 + k * 1.75), ry = rx * 0.17;
          const heat = 1 - k;
          const col = heat > 0.75 ? "255,246,225" : heat > 0.5 ? "255,206,140" : heat > 0.25 ? "245,140,70" : "190,70,50";
          fg.lineWidth = r * 0.07;
          fg.setLineDash([r * (0.3 + hash(i, 7) * 0.9), r * (0.08 + hash(i, 9) * 0.3)]);
          fg.lineDashOffset = -t * r * (2.2 - k * 1.4) * (reduce ? 0 : 1);
          const segs = 6; // Doppler beaming: the approaching (left) side is brighter
          for (let s = 0; s < segs; s++) {
            const a0 = (front ? 0 : Math.PI) + (s / segs) * Math.PI, a1 = a0 + Math.PI / segs + 0.01;
            const dop = 0.55 + 0.45 * -Math.cos((a0 + a1) / 2);
            fg.strokeStyle = `rgba(${col},${Math.min(1, (0.16 + heat * 0.5) * dop * boost)})`;
            fg.beginPath(); fg.ellipse(0, 0, rx, ry, -0.08, a0, a1); fg.stroke();
          }
        }
        fg.setLineDash([]);
      };
      disk(false); // far side, behind the hole
      // lensed image of the far disk: a bright halo arching around the shadow
      for (let i = 0; i < 10; i++) {
        const k = i / 9, rr = r * (1.08 + k * 0.42);
        fg.lineWidth = r * 0.05;
        fg.strokeStyle = `rgba(255,${Math.round(200 - k * 80)},${Math.round(140 - k * 80)},${(0.42 - k * 0.36) * boost})`;
        fg.beginPath(); fg.ellipse(0, 0, rr, rr * 0.94, -0.08, 0, Math.PI * 2); fg.stroke();
      }
      // event horizon shadow + photon ring
      fg.fillStyle = "#000"; fg.beginPath(); fg.arc(0, 0, r, 0, Math.PI * 2); fg.fill();
      fg.lineWidth = Math.max(1, r * 0.035); fg.strokeStyle = `rgba(255,236,200,${0.85 * Math.min(1, boost)})`;
      fg.beginPath(); fg.arc(0, 0, r * 1.02, 0, Math.PI * 2); fg.stroke();
      disk(true); // near side crosses in front of the shadow
      fg.restore();
    };

    const drawMail = (dt: number) => {
      if (!mail) return;
      mail.t += dt / 1.5;
      const t = Math.min(1, mail.t), e = t * t * (3 - 2 * t);
      const { x: hx, y: hy } = hole();
      const x = (1 - e) * (1 - e) * mail.x0 + 2 * (1 - e) * e * mail.cx + e * e * hx;
      const y = (1 - e) * (1 - e) * mail.y0 + 2 * (1 - e) * e * mail.cy + e * e * hy;
      const px = 3 * (1 - e * 0.85); // shrinks and stretches as it falls in
      const stretch = 1 + e * 2.5;
      fg.save();
      fg.translate(x, y); fg.rotate(Math.atan2(hy - y, hx - x) * e);
      fg.globalAlpha = 1 - Math.max(0, (t - 0.85) / 0.15);
      MAIL.forEach((row, j) => [...row].forEach((c, i) => {
        if (MAIL_PAL[c]) { fg.fillStyle = MAIL_PAL[c]; fg.fillRect((i - 7) * px * stretch, (j - 4.5) * px, px * stretch + 0.3, px + 0.3); }
      }));
      fg.restore();
      if (t >= 1) { mail = null; flare = 1; }
    };

    const onAbsorb = (ev: Event) => {
      const d = (ev as CustomEvent<{ x: number; y: number } | undefined>).detail;
      const r = fine.getBoundingClientRect();
      const x0 = (d?.x ?? r.left + w * 0.3) - r.left, y0 = (d?.y ?? r.top + h * 0.6) - r.top;
      const { x, y } = hole();
      mail = { x0, y0, cx: (x0 + x) / 2, cy: Math.min(y0, y) - h * 0.25, t: 0 };
    };
    window.addEventListener("bh-absorb", onAbsorb);

    let raf = 0, last = performance.now(), visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(fine);
    const ro = new ResizeObserver(() => { buildPixel(); buildFine(); });
    ro.observe(fine);
    buildPixel(); buildFine();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!visible || w === 0) return;
      const t = now / 1000;
      fg.setTransform(dpr, 0, 0, dpr, 0, 0);
      fg.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = s.a * (reduce ? 1 : 0.8 + Math.sin(t * 1.1 + s.p) * 0.2);
        if (s.glow) {
          const gr = fg.createRadialGradient(s.x, s.y, 0, s.x, s.y, 5);
          gr.addColorStop(0, `rgba(${s.tint},${a * 0.5})`); gr.addColorStop(1, `rgba(${s.tint},0)`);
          fg.fillStyle = gr; fg.beginPath(); fg.arc(s.x, s.y, 5, 0, Math.PI * 2); fg.fill();
        }
        fg.fillStyle = `rgba(${s.tint},${a})`;
        fg.beginPath(); fg.arc(s.x, s.y, s.r, 0, Math.PI * 2); fg.fill();
      }
      if (!reduce) {
        nextShoot -= dt;
        if (nextShoot <= 0) {
          nextShoot = 2.5 + Math.random() * 4;
          const ang = 0.42 + Math.random() * 0.25, sp = 700 + Math.random() * 400;
          shoots.push({ x: Math.random() * w * 0.7, y: Math.random() * h * 0.35, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: 0.55 + Math.random() * 0.3 });
        }
        for (let i = shoots.length - 1; i >= 0; i--) {
          const s = shoots[i];
          s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
          if (s.life > s.max) { shoots.splice(i, 1); continue; }
          const fade = Math.sin((s.life / s.max) * Math.PI), len = 0.16;
          const gr = fg.createLinearGradient(s.x, s.y, s.x - s.vx * len, s.y - s.vy * len);
          gr.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`); gr.addColorStop(1, "rgba(255,255,255,0)");
          fg.strokeStyle = gr; fg.lineWidth = 1.4; fg.lineCap = "round";
          fg.beginPath(); fg.moveTo(s.x, s.y); fg.lineTo(s.x - s.vx * len, s.y - s.vy * len); fg.stroke();
        }
      }
      if (bhCv.width !== Math.ceil(w / BH_PX) || bhCv.height !== Math.ceil(h / BH_PX)) { bhCv.width = Math.ceil(w / BH_PX); bhCv.height = Math.ceil(h / BH_PX); }
      const bg = bhCv.getContext("2d", { willReadFrequently: true });
      if (bg) {
        bg.setTransform(1 / BH_PX, 0, 0, 1 / BH_PX, 0, 0);
        bg.clearRect(0, 0, w, h);
        drawBlackHole(t, bg);
        // posterize: flat colour steps and hard alpha steps, so it reads as pixel art rather than a blurred render
        const id = bg.getImageData(0, 0, bhCv.width, bhCv.height), px = id.data;
        for (let i = 0; i < px.length; i += 4) {
          const a = px[i + 3];
          if (a < 18) { px[i + 3] = 0; continue; }
          px[i] = Math.min(255, Math.round(px[i] / 40) * 40);
          px[i + 1] = Math.min(255, Math.round(px[i + 1] / 40) * 40);
          px[i + 2] = Math.min(255, Math.round(px[i + 2] / 40) * 40);
          px[i + 3] = Math.min(255, Math.round(a / 64) * 64 || 64);
        }
        bg.putImageData(id, 0, 0);
        fg.imageSmoothingEnabled = false;
        fg.drawImage(bhCv, 0, 0, bhCv.width * BH_PX, bhCv.height * BH_PX);
      }
      drawMail(dt);
      flare = Math.max(0, flare - dt * 0.8);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("bh-absorb", onAbsorb); };
  }, []);

  return (
    <div className={className} aria-hidden="true">
      <canvas ref={pixRef} className="hole-pix" />
      <div className="hole-inner"><canvas ref={fineRef} className="hole-fine" /></div>
    </div>
  );
}
