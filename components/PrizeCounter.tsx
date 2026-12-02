"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { textRuns, textWidth } from "@/components/PixelLogo";
import { PixelIcon } from "@/components/Sprites";
import { pathsByColor } from "@/lib/pixelPath";
import { playLever, playReelSpin, playReelStop, playWin } from "@/lib/sfx";
import { studio1Mark } from "@/lib/brand";

type Perk = { icon: string; t: string; d: string; color: string };

const SPIN_MS = 2400;   // first reel
const STAGGER = 180;    // each next reel stops a little later

/**
 * Prize pool as a pixel slot machine: gold-trimmed cabinet with marquee bulbs, one reel window per
 * digit, a lever that pulls when the reels start, reels that blur while spinning and settle one by
 * one. Pixel coins float either side; the perks sit underneath.
 * value null = surprise: the same machine (same reels and commas as ₹1,00,000) lands on "?" on every reel until the amount is announced.
 */
export default function PrizeCounter({ value, label, sub, perks, suffix = "" }: { value: number | null; label: string; sub?: string; perks?: Perk[]; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [spin, setSpin] = useState(false);
  const [done, setDone] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [round, setRound] = useState(0);
  const [pull, setPull] = useState(0);            // lever travel 0..1 while dragging
  const drag = useRef<{ y: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSpin(true); io.disconnect(); } }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const mystery = value == null;
  const chars = mystery ? [..."?,??,???"] : [...value.toLocaleString("en-IN")];
  const isReel = (c: string) => (mystery ? c === "?" : /\d/.test(c));
  const digits = chars.filter(isReel).length;
  useEffect(() => {
    if (!spin) return;
    const total = SPIN_MS + (digits - 1) * STAGGER;
    const audible = round > 0;                     // the first spin runs on scroll, silently; pulls are audible
    const stopTicks = audible ? playReelSpin(total) : () => {};
    const timers = audible ? Array.from({ length: digits }, (_, k) => window.setTimeout(() => playReelStop(k), SPIN_MS + k * STAGGER - 60)) : [];
    const t = window.setTimeout(() => { setDone(true); if (audible) playWin(); }, total + 200);
    return () => { window.clearTimeout(t); timers.forEach(clearTimeout); stopTicks(); };
  }, [spin, digits, round]);

  // pull the lever: snap reels back to the start, then spin them again
  const respin = useCallback(() => {
    if (!done && spin) return;                    // still spinning
    playLever();
    setDone(false); setResetting(true); setSpin(false);
    requestAnimationFrame(() => requestAnimationFrame(() => { setResetting(false); setSpin(true); setRound((n) => n + 1); }));
  }, [done, spin]);
  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, h: e.currentTarget.getBoundingClientRect().height * 0.7 };
  };
  const onMove = (e: React.PointerEvent) => { if (drag.current) setPull(Math.max(0, Math.min(1, (e.clientY - drag.current.y) / drag.current.h))); };
  const onUp = () => {
    const pulled = pull;
    drag.current = null; setPull(0);
    if (pulled > 0.45 || pulled < 0.04) respin(); // a full pull, or a simple click / tap
  };

  let di = 0;
  const amount = mystery ? "a surprise, announced soon" : `₹${value.toLocaleString("en-IN")}${suffix}`;
  return (
    <div className="pp" ref={ref}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        {/* mosaic filter: lightly pixelates the reel numerals */}
        <filter id="pp-pixelate" x="0" y="0" width="100%" height="100%">
          <feFlood x="1" y="1" width="1" height="1" />
          <feComposite width="3" height="3" />
          <feTile result="grid" />
          <feComposite in="SourceGraphic" in2="grid" operator="in" />
          <feMorphology operator="dilate" radius="1.5" />
        </filter>
      </svg>
      <div className="pp-inner">

        <div className={`slot ${spin ? "is-spin" : ""} ${done ? "is-done" : ""} ${resetting ? "is-reset" : ""}`} role="img" aria-label={`${label}: ${amount}`}>
          <span className="slot-coins" aria-hidden="true">
            <i className="c1"><Coin /></i><i className="c2"><Coin /></i><i className="c3"><Coin /></i><i className="c4"><Coin /></i>
          </span>
          <div className="slot-body" aria-hidden="true">
          <span className="slot-dome" />
          <div className="slot-cab">
            <SlotSkin />
            <div className="slot-head"><PixelText text={`${label.toUpperCase()} +`} className="slot-title" /></div>
            <div className="slot-bulbs">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 2) * 0.45}s` }} />)}</div>
            <div className="slot-reels">
              <span className="slot-sym">₹</span>
              {chars.map((ch, i) => {
                if (!isReel(ch)) return <span key={i} className="slot-sym slot-comma">{ch}</span>;
                const k = di++;
                // strip row the reel stops on: the digit itself, or (surprise) a "?" placed at a different depth per reel
                const stop = mystery ? 30 + ((k * 3 + 4) % 10) : 30 + Number(ch);
                return (
                  <span key={i} className="slot-win">
                    <span className="slot-strip" style={{
                      transform: spin ? `translate3d(0, -${stop * 100 / 40}%, 0)` : "translate3d(0, 0, 0)",
                      transitionDuration: resetting ? "0ms" : `${SPIN_MS + k * STAGGER}ms`,
                      animationDelay: "0ms",
                      animationDuration: `${SPIN_MS + k * STAGGER}ms`,
                    }}>
                      {Array.from({ length: 40 }, (_, j) => <span key={j}>{mystery && j === stop ? "?" : j % 10}</span>)}
                    </span>
                  </span>
                );
              })}
              {suffix && <span className="slot-sym slot-suffix">{suffix}</span>}
            </div>
            <div className="slot-base"><span className="slot-tray"><i><Coin /></i><i><Coin /></i><i><Coin /></i></span></div>
          </div>
          </div>
          <button type="button" className={`slot-lever${pull ? " is-dragging" : ""}`} style={{ ["--pull" as string]: pull }}
            aria-label="Pull the lever to spin again"
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            onClick={(e) => { if (e.detail === 0) respin(); }}
            onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); respin(); } }}>
            <i className="arm" /><i className="knob" /><i className="hub" />
          </button>
        </div>

        {perks?.length ? (
          <ul className="pp-perks" aria-label={sub}>
            {perks.map((p) => (
              <li key={p.t} className={`pp-perk-${p.icon}`} style={{ ["--pc" as string]: p.color }}>
                <span className="pp-perk-ico" aria-hidden="true"><PixelIcon name={p.icon} className="pp-perk-px" /></span>
                <span className="pp-perk-tx"><b>{p.t}</b><span>{p.d}</span></span>
              </li>
            ))}
          </ul>
        ) : sub && <span className="pp-sub">{sub}</span>}
      </div>
    </div>
  );
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const BODY = ["#0d0d0d", "#141414", "#1b1b1b", "#232323", "#2c2c2c", "#363636"];
const TRIM = ["#6b3d00", "#a8650a", "#e0951a", "#f5b21d", "#ffd34d", "#fff1a8"];

/**
 * Cabinet skin painted as real pixel art (same ordered-dither shading as the planets):
 * light from the top-left, a bevelled gold trim, a slow light sweep and a few twinkling trim pixels.
 */
function SlotSkin() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext("2d");
    if (!cv || !g) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, visible = true, last = 0;
    const size = () => {
      const r = cv.getBoundingClientRect();
      const cell = Math.max(3, Math.round(r.width / 170));
      W = Math.max(8, Math.round(r.width / cell)); H = Math.max(8, Math.round(r.height / cell));
      cv.width = W; cv.height = H;
    };
    const paint = (t: number) => {
      const img = g.createImageData(W, H), d = img.data;
      const sweep = ((t / 4200) % 1.6) - 0.3;                     // diagonal light band position
      const put = (x: number, y: number, hex: string) => {
        const i = (y * W + x) * 4;
        d[i] = parseInt(hex.slice(1, 3), 16); d[i + 1] = parseInt(hex.slice(3, 5), 16); d[i + 2] = parseInt(hex.slice(5, 7), 16); d[i + 3] = 255;
      };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (edge === 0 && (x === 0 || x === W - 1) && (y === 0 || y === H - 1)) continue; // pixel corner
        const b = BAYER[(y & 3) * 4 + (x & 3)] - 0.5;
        const u = x / W, v = y / H;
        const band = Math.max(0, 1 - Math.abs(u * 0.8 + v * 0.4 - sweep) * 7);
        if (edge < 2) {
          // gold trim: lit on the top/left, shaded on the bottom/right
          const lit = (y < 2 || x < 2) ? 1 : 0, dark = (y > H - 3 || x > W - 3) ? 1 : 0;
          let lv = 3 + lit - dark * 2 + (edge === 1 ? -1 : 0) + band * 1.5 + b * 0.6;
          if (!reduce && edge === 0 && ((x * 7 + y * 13 + Math.floor(t / 260)) % 97) === 0) lv = 5; // twinkle
          put(x, y, TRIM[Math.max(0, Math.min(5, Math.round(lv)))]);
        } else {
          // body: top-left light, darker toward bottom-right, dithered into 6 tones
          const sh = 0.62 - v * 0.42 - u * 0.18 + (x < 5 ? 0.12 : 0) - (x > W - 6 ? 0.14 : 0) + band * 0.38;
          put(x, y, BODY[Math.max(0, Math.min(5, Math.floor(sh * 6 + b * 0.9)))]);
        }
      }
      // pixel "+" glints popping on the trim, one at a time
      if (!reduce) {
        const spots = [[3, 1], [W - 4, 1], [1, Math.floor(H / 2)], [W - 2, Math.floor(H * 0.7)], [Math.floor(W * 0.5), H - 2], [Math.floor(W * 0.25), 1]];
        const k = Math.floor(t / 900) % spots.length, ph = (t % 900) / 900;
        if (ph < 0.5) {
          const [gx, gy] = spots[k], arm = ph < 0.25 ? 1 : 2;
          for (let a = -arm; a <= arm; a++) {
            if (gx + a >= 0 && gx + a < W) put(gx + a, gy, a === 0 ? "#ffffff" : TRIM[5]);
            if (gy + a >= 0 && gy + a < H) put(gx, gy + a, a === 0 ? "#ffffff" : TRIM[5]);
          }
        }
      }
      g.putImageData(img, 0, 0);
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || t - last < 66) return;                      // ~15 fps is plenty for pixel art
      last = t; paint(t);
    };
    size(); paint(0);
    const ro = new ResizeObserver(() => { size(); paint(performance.now()); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    if (!reduce) raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className="slot-skin" aria-hidden="true" />;
}

function PixelText({ text, className }: { text: string; className?: string }) {
  const W = textWidth(text);
  return (
    <svg className={className} viewBox={`0 0 ${W} 7`} shapeRendering="crispEdges" role="img" aria-label={text}>
      {textRuns(text, 0, 0).map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w + 0.02} height={1.02} fill="currentColor" />)}
    </svg>
  );
}

// plain gold coin (rim, bevel, shine); the Studio1 mark is engraved into the face
const COIN = [
  "....KKKKKKK....",
  "..KKYYYYYYYKK..",
  ".KYYWWYYYYYYOK.",
  ".KYWWYYYYYYYOK.",
  "KYWYYYYYYYYYYOK",
  "KYWYYYYYYYYYYOK",
  "KYYYYYYYYYYYYOK",
  "KYYYYYYYYYYYYOK",
  "KYYYYYYYYYYYYOK",
  "KYYYYYYYYYYYOOK",
  "KYYYYYYYYYYYOOK",
  ".KYYYYYYYYYYOK.",
  ".KOYYYYYYYYOOK.",
  "..KKOOOOOOOKK..",
  "....KKKKKKK....",
];
const PAL: Record<string, string> = { K: "#5a3a00", Y: "#ffcf3a", O: "#d18f00", W: "#fff6c9" };
const COIN_PATHS = pathsByColor(COIN.flatMap((row, y) => [...row].flatMap((ch, x) => (PAL[ch] ? [{ x, y, c: PAL[ch] }] : []))));

// Studio1 mark rasterised once from the real logo, shared by every coin
let markCells: boolean[] | null = null;
let markPromise: Promise<boolean[]> | null = null;
const MARK = 9;
function loadMark() {
  markPromise ??= studio1Mark(MARK, "#000").then((g) => (markCells = g.cells.map(Boolean)));
  return markPromise;
}

function Coin() {
  const [mark, setMark] = useState<boolean[] | null>(markCells);
  useEffect(() => { if (!mark) loadMark().then(setMark).catch(() => {}); }, [mark]);
  const o = 3; // mark offset inside the 15×15 coin
  return (
    <svg className="pp-coin" viewBox="0 0 15 15" shapeRendering="crispEdges" aria-hidden="true">
      {COIN_PATHS.map((g) => <path key={g.c} d={g.d} fill={g.c} />)}
      {mark?.map((on, i) => {
        if (!on) return null;
        const x = o + (i % MARK), y = o + Math.floor(i / MARK);
        return (
          <g key={`m${i}`}>
            <rect x={x + 0.35} y={y + 0.35} width={1.02} height={1.02} fill="#fff1a8" opacity={0.55} />
            <rect x={x} y={y} width={1.02} height={1.02} fill="#a86a00" />
          </g>
        );
      })}
    </svg>
  );
}
