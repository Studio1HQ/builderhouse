"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PLAYLIST } from "@/lib/event";
import { Chiptune } from "@/lib/chiptune";
import { playClick } from "@/lib/sfx";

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
const Rects = ({ px }: { px: R[] }) => <>{px.map((r, i) => <rect key={i} x={r.x} y={r.y} width={1.02} height={1.02} fill={r.c} />)}</>;
function Turntable({ playing, className = "" }: { playing: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 48 36" shapeRendering="crispEdges" className={`tt ${className} ${playing ? "is-playing" : ""}`} aria-hidden="true">
      <rect x="1" y="0" width="46" height="34" fill="#7a2418" />
      <rect x="0" y="1" width="48" height="32" fill="#7a2418" />
      <rect x="1" y="1" width="46" height="32" fill="#e04a35" />
      <rect x="2" y="2" width="44" height="30" fill="#f2c27c" />
      <rect x="2" y="2" width="44" height="1" fill="#fde3a8" />
      <rect x="45" y="3" width="1" height="29" fill="#d99a4c" />
      <rect x="3" y="31" width="42" height="1" fill="#d99a4c" />
      <rect x="5" y="34" width="5" height="2" fill="#3a2a1e" />
      <rect x="38" y="34" width="5" height="2" fill="#3a2a1e" />
      <rect x="4" y="5" width="28" height="28" fill="#d99a4c" opacity="0.55" />
      <g className="tt-disc" style={{ transformOrigin: "17.5px 17.5px" }}><Rects px={DISC} /></g>
      <Rects px={SHEEN} />
      {[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={39 + c * 2} y={4 + r * 2} width="1" height="1" fill="#8a5a2b" />))}
      <rect x="40" y="23" width="3" height="2" fill="#e0457b" />
      <rect x="40" y="27" width="3" height="2" fill={playing ? "#7be05a" : "#a92a58"} />
      <g className="tt-arm" style={{ transformOrigin: "37.5px 6.5px" }}>
        <rect x="36" y="5" width="3" height="3" fill="#b88a2e" />
        <rect x="37" y="6" width="1" height="1" fill="#fde3a8" />
        {[[36, 8], [35, 10], [34, 12], [33, 14], [32, 16], [31, 18], [30, 20]].map(([x, y]) => (
          <g key={`${x}${y}`}><rect x={x} y={y} width="1.02" height="2.02" fill="#e8c070" /><rect x={x + 1} y={y} width="1" height="2" fill="#a77b2a" /></g>
        ))}
        <rect x="28" y="21" width="3" height="3" fill="#8a94a6" />
        <rect x="28" y="21" width="3" height="1" fill="#dfe2e6" />
      </g>
    </svg>
  );
}

const store = {
  get(k: string) { try { return window.localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { window.localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
};
const fmt = (s: number) => (isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

export default function MusicPlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const synth = useRef<Chiptune | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [time, setTime] = useState({ cur: 0, dur: 0 });
  const started = useRef(false);
  const track = PLAYLIST[idx];
  const isSynth = track.synth !== undefined;
  const progress = time.dur ? time.cur / time.dur : 0;

  // which tracks can actually play (file tracks are checked on load; synth tracks always can)
  const avail = useRef<boolean[]>(PLAYLIST.map(() => true));
  const [availState, setAvailState] = useState<boolean[]>(PLAYLIST.map(() => true));
  const step = useCallback((i: number, d = 1) => {
    const n = PLAYLIST.length;
    for (let k = 1; k <= n; k++) {
      const j = (((i + d * k) % n) + n) % n;
      if (avail.current[j]) return j;
    }
    return i;
  }, []);
  const next = useCallback(() => setIdx((i) => step(i)), [step]);
  useEffect(() => {
    let alive = true;
    Promise.all(PLAYLIST.map((t) => (t.src ? fetch(t.src, { method: "HEAD" }).then((r) => r.ok).catch(() => false) : Promise.resolve(true))))
      .then((ok) => {
        if (!alive) return;
        avail.current = ok;
        setAvailState(ok);
        setIdx((i) => (ok[i] ? i : step(i)));
      });
    return () => { alive = false; };
  }, [step]);

  // engines
  useEffect(() => {
    const a = new Audio();
    a.preload = "auto";
    audio.current = a;
    const s = new Chiptune();
    synth.current = s;
    const v = parseFloat(store.get("bh-vol") ?? "1");
    const m = store.get("bh-muted") === "1";
    const vol = isNaN(v) ? 1 : v;
    a.volume = vol; a.muted = m; s.setVolume(vol); s.setMuted(m);
    setVolume(vol); setMuted(m);
    const on = {
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
      ended: () => next(),
      error: () => { if (a.getAttribute("src")) next(); }, // missing file -> skip to the next track
      timeupdate: () => setTime({ cur: a.currentTime, dur: a.duration || 0 }),
    };
    (Object.keys(on) as (keyof typeof on)[]).forEach((k) => a.addEventListener(k, on[k]));
    s.onEnded = () => next();
    const tick = window.setInterval(() => { if (s.playing) setTime(s.position); }, 250);
    return () => {
      a.pause(); s.stop(); clearInterval(tick);
      (Object.keys(on) as (keyof typeof on)[]).forEach((k) => a.removeEventListener(k, on[k]));
    };
  }, [next]);

  // load current track (file or synth); continue straight into it, no fades
  useEffect(() => {
    const a = audio.current, s = synth.current;
    if (!a || !s) return;
    a.pause();
    s.stop();
    setTime({ cur: 0, dur: 0 });
    if (track.synth !== undefined) {
      a.removeAttribute("src");
      s.load(track.synth);
      setTime(s.position);
      if (started.current) s.play().then(() => setPlaying(true));
      else setPlaying(false);
    } else if (track.src) {
      a.src = track.src;
      a.load();
      if (started.current) a.play().catch(() => setPlaying(false));
    }
  }, [track]);

  const start = useCallback(() => {
    started.current = true;
    synth.current?.unlock(); // create/resume the audio context inside the user gesture
    if (PLAYLIST[idx].synth !== undefined) synth.current?.play().then(() => setPlaying(true));
    else audio.current?.play().catch(() => setPlaying(false));
  }, [idx]);
  const pause = () => {
    if (isSynth) { synth.current?.pause(); setPlaying(false); } else audio.current?.pause();
  };

  // sound needs a user gesture: begin on the first click / tap / key anywhere
  useEffect(() => {
    const kick = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(".mp")) return;
      if (!started.current && store.get("bh-paused") !== "1") start();
      window.removeEventListener("pointerdown", kick);
      window.removeEventListener("keydown", kick);
    };
    window.addEventListener("pointerdown", kick);
    window.addEventListener("keydown", kick);
    return () => { window.removeEventListener("pointerdown", kick); window.removeEventListener("keydown", kick); };
  }, [start]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", esc); };
  }, [open]);

  const toggle = () => {
    if (playing) { pause(); store.set("bh-paused", "1"); } else { store.set("bh-paused", "0"); start(); }
  };
  const go = (d: number) => { started.current = true; setIdx((i) => step(i, d)); };
  const setMute = (m: boolean) => {
    if (audio.current) audio.current.muted = m;
    synth.current?.setMuted(m);
    setMuted(m);
    store.set("bh-muted", m ? "1" : "0");
  };
  const onVol = (v: number) => {
    if (audio.current) audio.current.volume = v;
    synth.current?.setVolume(v);
    setVolume(v);
    setMute(v === 0);
    store.set("bh-vol", String(v));
  };
  const seek = (f: number) => {
    if (isSynth) { synth.current?.seek(f); if (synth.current) setTime(synth.current.position); }
    else if (audio.current && time.dur) audio.current.currentTime = f * time.dur;
  };

  const SEG = 32;
  return (
    <div
      className={`mp ${playing ? "is-playing" : ""} ${open ? "is-open" : ""}`} ref={root}
      onClickCapture={(e) => { if ((e.target as Element).closest("button")) playClick(!playing); }}
    >
      <button type="button" className="mp-trigger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="dialog" aria-label="Music player">
        <Turntable playing={playing} className="tt-mini" />
        <span className="mp-eq" aria-hidden="true"><i /><i /><i /></span>
        <Glyph name="chev" className="mp-chev" />
      </button>

      {open && (
        <div className="mp-panel" role="dialog" aria-label="Music player">
          <div className="mp-head">
            <button type="button" className="mp-deck" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <Turntable playing={playing} className="tt-deck" />
            </button>
            <div className="mp-info">
              <span className="mp-label">{playing ? "Now playing" : "Paused"} · {idx + 1}/{PLAYLIST.length}</span>
              <span className="mp-title">{track.title}</span>
              <span className="mp-sub">{isSynth ? "Builder House chiptune" : "From your playlist"}</span>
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
                <button type="button" className={i === idx ? "on" : ""} disabled={!availState[i]} onClick={() => { started.current = true; setIdx(i); }}>
                  <span className="mp-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mp-tn">{t.title}</span>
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
