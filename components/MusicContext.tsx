"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { PLAYLIST, type Track } from "@/lib/event";
import { Chiptune } from "@/lib/chiptune";

/**
 * Music engine shared across the whole app (mounted once in the root layout),
 * so playback continues while navigating landing → login → dashboard.
 */
type Music = {
  idx: number; track: Track; isSynth: boolean; playing: boolean; muted: boolean; volume: number;
  time: { cur: number; dur: number }; progress: number; availState: boolean[];
  autoplayBlocked: boolean;
  toggle: () => void; go: (d: number) => void; pick: (i: number) => void;
  setMute: (m: boolean) => void; onVol: (v: number) => void; seek: (f: number) => void;
};
const Ctx = createContext<Music | null>(null);
export const useMusic = () => useContext(Ctx);

const store = {
  get(k: string) { try { return window.localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { window.localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
};

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const synth = useRef<Chiptune | null>(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [time, setTime] = useState({ cur: 0, dur: 0 });
  const started = useRef(false);
  const blobs = useRef(new Map<string, Promise<string>>()); // downloaded tracks, by file address
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const track = PLAYLIST[idx];
  const isSynth = track.synth !== undefined;
  const progress = time.dur ? time.cur / time.dur : 0;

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
    Promise.all(PLAYLIST.map((t) => (t.src ? fetch(t.src.split("#")[0], { method: "HEAD" }).then((r) => r.ok).catch(() => false) : Promise.resolve(true))))
      .then((ok) => { if (!alive) return; avail.current = ok; setAvailState(ok); setIdx((i) => (ok[i] ? i : step(i))); });
    return () => { alive = false; };
  }, [step]);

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
      error: () => { if (a.getAttribute("src")) next(); },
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

  useEffect(() => {
    const a = audio.current, s = synth.current;
    if (!a || !s) return;
    a.pause(); s.stop();
    setTime({ cur: 0, dur: 0 });
    if (track.synth !== undefined) {
      a.removeAttribute("src");
      s.load(track.synth);
      setTime(s.position);
      if (started.current) s.play().then(() => setPlaying(true)); else setPlaying(false);
    } else if (track.src) {
      // The file is downloaded in full first and played from memory. Pointing the player straight at the file
      // lets the browser pause the download half-way, and on the live site (one shared HTTP/2 connection)
      // that paused download held up every later request, so links like "Apply to partner" did nothing.
      const [url, frag = ""] = track.src.split("#");
      const startAt = parseFloat(/(?:^|&)t=([\d.]+)/.exec(frag)?.[1] ?? "0") || 0;
      a.removeAttribute("src");
      let alive = true;
      let got = blobs.current.get(url);
      if (!got) {
        got = fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => URL.createObjectURL(b));
        blobs.current.set(url, got);
      }
      got.then((blobUrl) => {
        if (!alive) return;
        a.src = blobUrl;
        if (startAt) a.addEventListener("loadedmetadata", () => { a.currentTime = startAt; }, { once: true });
        a.load();
        if (started.current) a.play().catch(() => setPlaying(false));
      }).catch(() => { blobs.current.delete(url); if (alive) next(); });
      return () => { alive = false; };
    }
  }, [track, next]);

  const start = useCallback(() => {
    started.current = true;
    synth.current?.unlock();
    if (PLAYLIST[idx].synth !== undefined) synth.current?.play().then(() => setPlaying(true));
    else audio.current?.play().catch(() => setPlaying(false));
  }, [idx]);
  const pause = useCallback(() => {
    if (PLAYLIST[idx].synth !== undefined) { synth.current?.pause(); setPlaying(false); } else audio.current?.pause();
  }, [idx]);

  // autoplay the space track on arrival (unless the visitor paused it before). Browsers that allow
  // autoplay start right away; the rest block it, and the first click / tap / key below starts it instead.
  useEffect(() => {
    if (store.get("bh-paused") === "1") return;
    let id = 0, tries = 0;
    const attempt = () => {
      if (started.current) return;
      const a = audio.current;
      // wait (up to ~15 s) for the track to download
      if (!a?.getAttribute("src") && PLAYLIST[idx].synth === undefined && tries++ < 60) { id = window.setTimeout(attempt, 250); return; }
      if (!a?.getAttribute("src")) { setAutoplayBlocked(true); return; } // synth audio always needs a gesture
      a.play().then(() => { started.current = true; }).catch(() => { setAutoplayBlocked(true); /* blocked: wait for a gesture */ });
    };
    // on the landing page, wait for the preloader to finish; elsewhere start shortly after load
    const onDone = () => { id = window.setTimeout(attempt, 150); };
    const hasPreloader = !!document.querySelector(".preloader");
    if (hasPreloader) window.addEventListener("bh-preloader-done", onDone, { once: true });
    else id = window.setTimeout(attempt, 600);
    return () => { clearTimeout(id); window.removeEventListener("bh-preloader-done", onDone); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // pause while the visitor is away (tab hidden, window minimised, app switched); when they come back,
  // resume where it stopped and fade the volume in, so it never jumps or stutters
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  useEffect(() => {
    let awayPaused = false, raf = 0;
    const setVol = (v: number) => { if (audio.current) audio.current.volume = v; synth.current?.setVolume(v); };
    const fadeIn = (to: number, ms = 700) => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / ms);
        setVol(to * k * k * (3 - 2 * k)); // smoothstep
        if (k < 1) raf = requestAnimationFrame(step);
      };
      setVol(0);
      raf = requestAnimationFrame(step);
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (!playingRef.current) return;
        awayPaused = true;
        cancelAnimationFrame(raf);
        pause();
      } else if (awayPaused) {
        awayPaused = false;
        if (store.get("bh-paused") === "1") return;
        fadeIn(volumeRef.current);
        start();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { document.removeEventListener("visibilitychange", onVisibility); cancelAnimationFrame(raf); };
  }, [start, pause]);

  // browsers need a user gesture before sound: start on the first click / tap / key anywhere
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

  const setMute = (m: boolean) => {
    if (audio.current) audio.current.muted = m;
    synth.current?.setMuted(m);
    setMuted(m);
    store.set("bh-muted", m ? "1" : "0");
  };
  const value: Music = {
    idx, track, isSynth, playing, muted, volume, time, progress, availState, autoplayBlocked: autoplayBlocked && !playing,
    toggle: () => { if (playing) { pause(); store.set("bh-paused", "1"); } else { store.set("bh-paused", "0"); start(); } },
    go: (d) => { started.current = true; setIdx((i) => step(i, d)); },
    pick: (i) => { started.current = true; setIdx(i); },
    setMute,
    onVol: (v) => {
      if (audio.current) audio.current.volume = v;
      synth.current?.setVolume(v);
      setVolume(v); setMute(v === 0);
      store.set("bh-vol", String(v));
    },
    seek: (f) => {
      if (PLAYLIST[idx].synth !== undefined) { synth.current?.seek(f); if (synth.current) setTime(synth.current.position); }
      else if (audio.current && time.dur) audio.current.currentTime = f * time.dur;
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
