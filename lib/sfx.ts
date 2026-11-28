// Original UI "tick" sound, synthesised live (no audio file): a soft filtered
// noise transient plus a short pitched blip, like a premium mechanical toggle.
let ctx: AudioContext | null = null;

function getCtx() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx ??= new AC({ latencyHint: "interactive" });
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Create/unlock the audio context during a user gesture so the first click isn't late or silent. */
export function primeAudio() {
  try { getCtx(); } catch { /* audio unavailable */ }
}

export function playClick(on = true) {
  try {
    const ctx = getCtx();
    const t = ctx.currentTime + 0.005;
    const out = ctx.createGain();
    out.gain.value = 0.55;
    out.connect(ctx.destination);

    // transient: 12 ms of band-passed noise
    const len = Math.floor(ctx.sampleRate * 0.012);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.value = 3800; bp.Q.value = 1.2;
    noise.connect(bp).connect(out);
    noise.start(t);

    // body: a quick pitched blip, higher for "on", lower for "off"
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(on ? 1500 : 1100, t);
    osc.frequency.exponentialRampToValueAtTime(on ? 900 : 650, t + 0.05);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 0.08);
  } catch {
    /* audio unavailable — silently ignore */
  }
}

/** Music-player button sound: a soft, low "deck" thunk with a brief vinyl crackle — distinct from the UI click. */
export function playDeck(on = true) {
  try {
    const ctx = getCtx();
    const t = ctx.currentTime + 0.005;
    const out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);

    // low thunk
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(on ? 260 : 200, t);
    osc.frequency.exponentialRampToValueAtTime(on ? 120 : 90, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g).connect(out);
    osc.start(t); osc.stop(t + 0.16);

    // crackle: a few sparse low-passed noise pops
    const len = Math.floor(ctx.sampleRate * 0.09);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() < 0.004 ? (Math.random() * 2 - 1) * (1 - i / len) : 0;
    const n = ctx.createBufferSource();
    n.buffer = buf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 2400;
    const ng = ctx.createGain(); ng.gain.value = 0.6;
    n.connect(lp).connect(ng).connect(out);
    n.start(t);
  } catch {
    /* audio unavailable */
  }
}

/** Paper page-turn: a soft swish (band-passed noise sweeping up) ending in a light flap. */
export function playPageTurn() {
  try {
    const ctx = getCtx();
    const t = ctx.currentTime + 0.005, dur = 0.42;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const p = i / len;
      const env = Math.sin(Math.PI * Math.min(1, p * 1.15)) ** 1.6;      // swell then fade
      const flutter = 0.75 + 0.25 * Math.sin(p * 90 + Math.sin(p * 13) * 4); // paper flutter
      d[i] = (Math.random() * 2 - 1) * env * flutter;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(3600, t + dur * 0.7);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass"; hp.frequency.value = 400;
    const g = ctx.createGain(); g.gain.value = 0.32;
    src.connect(bp).connect(hp).connect(g).connect(ctx.destination);
    src.start(t);
    // the flap as the page lands
    const len2 = Math.floor(ctx.sampleRate * 0.05);
    const b2 = ctx.createBuffer(1, len2, ctx.sampleRate);
    const d2 = b2.getChannelData(0);
    for (let i = 0; i < len2; i++) d2[i] = (Math.random() * 2 - 1) * (1 - i / len2) ** 3;
    const s2 = ctx.createBufferSource(); s2.buffer = b2;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800;
    const g2 = ctx.createGain(); g2.gain.value = 0.28;
    s2.connect(lp).connect(g2).connect(ctx.destination);
    s2.start(t + dur * 0.82);
  } catch {
    /* audio unavailable */
  }
}

/* ---------- slot machine (all synthesised, no audio files) ---------- */
function noiseBurst(c: AudioContext, t: number, dur: number, freq: number, q: number, gain: number, out: AudioNode) {
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
  const src = c.createBufferSource(); src.buffer = buf;
  const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(bp).connect(g).connect(out); src.start(t);
}
function tone(c: AudioContext, t: number, f0: number, f1: number, dur: number, type: OscillatorType, gain: number, out: AudioNode) {
  const o = c.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}

/** Lever pull: a ratchet run down the handle, then a heavy mechanical clunk. */
export function playLever() {
  try {
    const c = getCtx(), t = c.currentTime + 0.01;
    const out = c.createGain(); out.gain.value = 0.5; out.connect(c.destination);
    for (let i = 0; i < 6; i++) noiseBurst(c, t + i * 0.035, 0.012, 2600 - i * 180, 2, 0.5, out);
    noiseBurst(c, t + 0.24, 0.08, 420, 0.9, 1.1, out);
    tone(c, t + 0.24, 120, 55, 0.18, "sine", 0.6, out);
  } catch { /* audio unavailable */ }
}

/** Reels spinning: a fast run of soft ticks that slows down over `ms`. Returns a stop function. */
export function playReelSpin(ms: number) {
  try {
    const c = getCtx(), t0 = c.currentTime + 0.02;
    const out = c.createGain(); out.gain.value = 0.22; out.connect(c.destination);
    let t = 0, gap = 0.035;
    while (t < ms / 1000) {
      noiseBurst(c, t0 + t, 0.008, 3200, 3, 0.6, out);
      t += gap; gap *= 1.018; // gently slows down
    }
    return () => { try { out.gain.setTargetAtTime(0, c.currentTime, 0.02); } catch { /* ignore */ } };
  } catch { return () => {}; }
}

/** One reel locking into place. */
export function playReelStop(i = 0) {
  try {
    const c = getCtx(), t = c.currentTime + 0.005;
    const out = c.createGain(); out.gain.value = 0.45; out.connect(c.destination);
    noiseBurst(c, t, 0.03, 1400, 1.4, 0.9, out);
    tone(c, t, 520 + i * 30, 300, 0.07, "triangle", 0.35, out);
  } catch { /* audio unavailable */ }
}

/** Bell strike: bright inharmonic partials with a long ring, like a casino payout bell. */
function bell(c: AudioContext, t: number, f: number, gain: number, out: AudioNode) {
  [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.93, 0.1]].forEach(([m, a]) => {
    const o = c.createOscillator(); o.type = "sine"; o.frequency.value = f * m;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain * a, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9 / Math.sqrt(m));
    o.connect(g).connect(out); o.start(t); o.stop(t + 1);
  });
}

/** Win: "ding ding ding ding ding" payout bells, then a cascade of coins dropping into the tray. */
export function playWin() {
  try {
    const c = getCtx(), t = c.currentTime + 0.03;
    const out = c.createGain(); out.gain.value = 0.32; out.connect(c.destination);
    const notes = [1318.5, 1318.5, 1318.5, 1318.5, 1567.98, 2093];      // E6 ×4, G6, C7
    notes.forEach((f, i) => bell(c, t + i * 0.16, f, i === notes.length - 1 ? 0.5 : 0.36, out));
    for (let i = 0; i < 14; i++) {                                     // coins: short metallic clinks
      const ct = t + 0.95 + i * 0.055 + Math.random() * 0.03;
      tone(c, ct, 3200 + Math.random() * 1600, 2600, 0.06, "triangle", 0.12, out);
      noiseBurst(c, ct, 0.01, 6000, 4, 0.25, out);
    }
  } catch { /* audio unavailable */ }
}
