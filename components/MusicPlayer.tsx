"use client";

import { pathsByColor } from "@/lib/pixelPath";
import { useEffect, useRef, useState } from "react";
import { PLAYLIST } from "@/lib/event";
import { useMusic } from "@/components/MusicContext";
import { playDeck } from "@/lib/sfx";

/* ---------- pixel glyphs ---------- */
const GLYPH: Record<string, string[]> = {
  play: ["#......", "###....", "#####..", "#######", "#####..", "###....", "#......"],
  pause: ["##.##", "##.##", "##.##", "##.##", "##.##", "##.##", "##.##"],
  next: ["#....##", "##...##", "###..##", "####.##", "###..##", "##...##", "#....##"],
  prev: ["##....#", "##...##", "##..###", "##.####", "##..###", "##...##", "##....#"],
  sound: ["...#....", "..##..#.", "####...#", "####.#.#", "####...#", "..##..#.", "...#...."],
  muted: ["...#....", "..##....", "####.#.#", "####..#.", "####.#.#", "..##....", "...#...."],
  chev: ["#.....#", ".#...#.", "..#.#..", "...#..."],
};
function Glyph({ name, className = "mp-glyph" }: { name: keyof typeof GLYPH; className?: string }) {
  const m = GLYPH[name];
  return (
    <svg viewBox={`0 0 ${m[0].length} ${m.length}`} shapeRendering="crispEdges" aria-hidden="true" className={className}>
      {m.flatMap((row, y) => [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill="currentColor" /> : null)))}
    </svg>
  );
}

/* ---------- pixel turntable ---------- */
type R = { x: number; y: number; c: string };
const DISC: R[] = (() => {
  const out: R[] = [];
  const cx = 17, cy = 17, Rr = 13;
  for (let y = cy - Rr; y <= cy + Rr; y++) for (let x = cx - Rr; x <= cx + Rr; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (d > Rr) continue;
    let c = d > Rr - 0.9 ? "#0a0f1e" : Math.floor(d) % 3 === 0 ? "#22335c" : "#152243";
    if (d < 4.6) c = d < 0.9 ? "#0b0d14" : d > 3.7 ? "#a92a58" : "#e0457b";
    out.push({ x, y, c });
  }
  out.push({ x: 19, y: 15, c: "#ffd1e0" }, { x: 20, y: 15, c: "#ffd1e0" }, { x: 7, y: 12, c: "#3b5590" });
  return out;
})();
const SHEEN: R[] = (() => {
  const out: R[] = [];
  for (let y = 4; y < 30; y++) for (let x = 4; x < 30; x++) {
    const dx = x + 0.5 - 17, dy = y + 0.5 - 17, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d > 6 && d < 11.8 && a < -1.9 && a > -2.7 && Math.floor(d) % 2 === 0) out.push({ x, y, c: "#4a68a6" });
  }
  return out;
})();
const PLATTER: R[] = (() => {
  const out: R[] = [];
  for (let y = 2; y < 33; y++) for (let x = 2; x < 33; x++) {
    const d = Math.hypot(x + 0.5 - 17.5, y + 0.5 - 17.5);
    if (d <= 15 && d > 13.4) out.push({ x, y, c: d > 14.3 ? "#d99a4c" : "#7a4a22" });
  }
  return out;
})();
const Rects = ({ px }: { px: R[] }) => <>{pathsByColor(px).map((g) => <path key={g.c} d={g.d} fill={g.c} />)}</>;
const LABEL_KEYS: Record<string, 0 | 1 | 2> = { "#e0457b": 0, "#a92a58": 1, "#ffd1e0": 2 };
function Turntable({ playing, className = "", label }: { playing: boolean; className?: string; label?: [string, string, string] }) {
  const disc = label ? DISC.map((r) => (r.c in LABEL_KEYS ? { ...r, c: label[LABEL_KEYS[r.c]] } : r)) : DISC;
  return (
    <svg viewBox="0 0 48 34" shapeRendering="crispEdges" className={`tt ${className} ${playing ? "is-playing" : ""}`} aria-hidden="true">
      {/* red lacquer shell with a dark outline, rounded corners (no feet) */}
      <rect x="1" y="0" width="46" height="34" fill="#5e1a10" />
      <rect x="0" y="1" width="48" height="32" fill="#5e1a10" />
      <rect x="1" y="1" width="46" height="32" fill="#e04a35" />
      <rect x="1" y="1" width="46" height="1" fill="#ff7a5c" />
      <rect x="1" y="32" width="46" height="1" fill="#a9301f" />
      {/* cream top plate with bevel */}
      <rect x="2" y="2" width="44" height="30" fill="#f2c27c" />
      <rect x="2" y="2" width="44" height="1" fill="#fde3a8" />
      <rect x="2" y="2" width="1" height="30" fill="#fbd796" />
      <rect x="45" y="3" width="1" height="29" fill="#d99a4c" />
      <rect x="3" y="31" width="42" height="1" fill="#d99a4c" />
      {/* platter well */}
      <Rects px={PLATTER} />
      <g className="tt-disc" style={{ transformOrigin: "17.5px 17.5px" }}><Rects px={disc} /></g>
      <Rects px={SHEEN} />
      {/* speaker grille */}
      <rect x="37" y="3" width="8" height="12" fill="#e7b46c" />
      {[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={38 + c * 2 + (r % 2)} y={4 + r * 2} width="1" height="1" fill="#8a5a2b" />))}
      {/* buttons + power LED */}
      <rect x="38" y="22" width="5" height="3" fill="#a9301f" /><rect x="38" y="22" width="5" height="1" fill="#ff7a5c" />
      <rect x="38" y="26" width="5" height="3" fill="#8a5a2b" /><rect x="38" y="26" width="5" height="1" fill="#c08850" />
      <rect x="44" y="27" width="1" height="1" fill={playing ? "#7be05a" : "#7a2418"} />
      {/* brass tonearm */}
      <g className="tt-arm" style={{ transformOrigin: "35.5px 6.5px" }}>
        <rect x="34" y="5" width="3" height="3" fill="#8a5a2b" />
        <rect x="35" y="6" width="1" height="1" fill="#fde3a8" />
        {[[35, 8], [34, 10], [33, 12], [32, 14], [31, 16], [30, 18], [29, 20]].map(([x, y]) => (
          <g key={`${x}${y}`}><rect x={x} y={y} width="1.02" height="2.02" fill="#f0cd7c" /><rect x={x + 1} y={y} width="0.6" height="2" fill="#a77b2a" /></g>
        ))}
        <rect x="27" y="21" width="3" height="3" fill="#5c6272" />
        <rect x="27" y="21" width="3" height="1" fill="#dfe2e6" />
      </g>
    </svg>
  );
}

/** Small record in the track's own label colours (playlist). */
function MiniCD({ label, spin }: { label?: [string, string, string]; spin: boolean }) {
  const disc = label ? DISC.map((r) => (r.c in LABEL_KEYS ? { ...r, c: label[LABEL_KEYS[r.c]] } : r)) : DISC;
  return (
    <svg viewBox="4 4 27 27" shapeRendering="crispEdges" className={`mp-cd${spin ? " is-spinning" : ""}`} aria-hidden="true">
      <g className="mp-cd-disc" style={{ transformOrigin: "17.5px 17.5px" }}><Rects px={disc} /></g>
    </svg>
  );
}

const fmt = (s: number) => (isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/** Turntable player UI. Playback state lives in MusicProvider (root layout), so it continues across pages. */
export default function MusicPlayer() {
  const m = useMusic();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const deck = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", esc); };
  }, [open]);
  if (!m) return null;
  const { idx, track, isSynth, playing, muted, volume, time, progress, availState, toggle, go, pick, setMute, onVol, seek } = m;

  // pick a record: it pops out of the list, flies onto the turntable, lands and starts playing
  const choose = (i: number, from: HTMLElement | null) => {
    if (swapping) return;
    if (i === idx) { toggle(); return; }
    const srcEl = from?.querySelector<SVGElement>(".mp-cd");
    const src = srcEl?.getBoundingClientRect();
    // land exactly on the turntable's own disc
    const dst = deck.current?.querySelector(".tt-disc")?.getBoundingClientRect();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!srcEl || !src || !dst || reduce || typeof Element.prototype.animate !== "function") { pick(i); return; }

    const fly = srcEl.cloneNode(true) as SVGElement;
    fly.setAttribute("class", "mp-cd mp-cd-fly");
    Object.assign(fly.style, { left: `${src.left}px`, top: `${src.top}px`, width: `${src.width}px`, height: `${src.height}px` });
    document.body.appendChild(fly);
    setSwapping(true);

    // centre-to-centre move along a curved path (quadratic arc), sampled so the motion is one smooth curve
    const sx = src.left + src.width / 2, sy = src.top + src.height / 2;
    const ex = dst.left + dst.width / 2, ey = dst.top + dst.height / 2;
    const cx = (sx + ex) / 2, cy = Math.min(sy, ey) - 70;
    const k = dst.width / src.width;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic
    const frames: Keyframe[] = [];
    const N = 24;
    for (let f = 0; f <= N; f++) {
      const t = ease(f / N), u = 1 - t;
      const x = u * u * sx + 2 * u * t * cx + t * t * ex, y = u * u * sy + 2 * u * t * cy + t * t * ey;
      const sc = 1 + (k - 1) * t + Math.sin(Math.PI * t) * 0.18;               // grows a little mid-flight
      frames.push({ transform: `translate(${x - sx}px, ${y - sy}px) rotate(${t * 360}deg) scale(${sc})` });
    }
    const a = fly.animate(frames, { duration: 820, easing: "linear", fill: "forwards" });
    a.onfinish = () => {
      pick(i);
      setSwapping(false);                                                        // real disc fades back in (CSS)
      fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out", fill: "forwards" }).onfinish = () => fly.remove();
    };
  };

  const SEG = 32;
  return (
    <div
      className={`mp ${playing ? "is-playing" : ""} ${open ? "is-open" : ""}`} ref={root}
      onClickCapture={(e) => { if ((e.target as Element).closest("button")) playDeck(!playing); }}
    >
      {m.autoplayBlocked && !open && <span className="mp-hint" role="status">Tap anywhere for sound</span>}
      <button type="button" className="mp-trigger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="dialog" aria-label="Music player">
        <Turntable playing={playing} className="tt-mini" label={track.label} />
      </button>

      {open && (
        <div className="mp-panel" role="dialog" aria-label="Music player">
          <div className="mp-head">
            <button type="button" ref={deck} className={`mp-deck${swapping ? " is-swapping" : ""}`} onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <Turntable playing={playing} className="tt-deck" label={track.label} />
            </button>
            <div className="mp-info">
              <span className="mp-label">{playing ? "Now playing" : "Paused"} · {idx + 1}/{PLAYLIST.length}</span>
              <span className="mp-title">{track.title}</span>
              <span className="mp-sub">{track.artist ?? (isSynth ? "Builder House chiptune" : "")}</span>
            </div>
            <button type="button" className="mp-play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <Glyph name={playing ? "pause" : "play"} className="mp-glyph-lg" />
            </button>
          </div>

          <div className="mp-progress">
            <button type="button" className="mp-bar" aria-label="Seek" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek((e.clientX - r.left) / r.width); }}>
              {Array.from({ length: SEG }).map((_, i) => <i key={i} className={i / SEG < progress ? "on" : ""} />)}
            </button>
            <span className="mp-time">{fmt(time.cur)} / {fmt(time.dur)}</span>
          </div>

          <div className="mp-row">
            <button type="button" className="mp-btn" onClick={() => go(-1)} aria-label="Previous track"><Glyph name="prev" /></button>
            <button type="button" className="mp-btn" onClick={() => go(1)} aria-label="Next track"><Glyph name="next" /></button>
            <span className="mp-sep" />
            <button type="button" className="mp-btn" onClick={() => setMute(!muted)} aria-label={muted ? "Unmute" : "Mute"} aria-pressed={muted}><Glyph name={muted || volume === 0 ? "muted" : "sound"} /></button>
            <input className="mp-vol" type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume} onChange={(e) => onVol(parseFloat(e.target.value))} aria-label="Volume" style={{ ["--v" as string]: `${(muted ? 0 : volume) * 100}%` }} />
          </div>

          <ol className="mp-list">
            {PLAYLIST.map((t, i) => (
              <li key={t.title}>
                <button type="button" className={i === idx ? "on" : ""} disabled={!availState[i]} onClick={(e) => choose(i, e.currentTarget)}
                  aria-label={`${t.title}${t.artist ? ` by ${t.artist}` : ""}${i === idx ? (playing ? " (playing)" : " (paused)") : ""}`}>
                  <MiniCD label={t.label} spin={i === idx && playing} />
                  <span className="mp-tt"><span className="mp-tn">{t.title}</span>{t.artist && <span className="mp-ta">{t.artist}</span>}</span>
                  {!availState[i] && <span className="mp-miss">Not added</span>}
                  {i === idx && playing && <span className="mp-eq sm" aria-hidden="true"><i /><i /><i /></span>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
