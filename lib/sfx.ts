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
