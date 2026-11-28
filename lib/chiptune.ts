// Tiny Web Audio chiptune engine. Original tracks, generated live in the
// browser: square-wave lead, triangle bass, noise drums. No audio files needed.

type Song = {
  title: string;
  bpm: number;
  chords: number[][]; // one chord (MIDI notes) per bar
  bassRoots: number[]; // one root per bar
  rhythm: number[]; // 16-step lead rhythm (1 = note)
  order: number[]; // index into chord tones per lead hit
  loops: number;
};

export const SONGS: Song[] = [
  {
    title: "Orbit Run",
    bpm: 148,
    chords: [[69, 72, 76, 81], [65, 69, 72, 77], [72, 76, 79, 84], [67, 71, 74, 79]],
    bassRoots: [45, 41, 48, 43],
    rhythm: [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0],
    order: [0, 1, 2, 3, 2, 1, 2, 0, 1, 3, 2, 1],
    loops: 8,
  },
  {
    title: "Launch Window",
    bpm: 128,
    chords: [[74, 78, 81, 86], [71, 74, 78, 83], [67, 71, 74, 79], [69, 73, 76, 81]],
    bassRoots: [50, 47, 43, 45],
    rhythm: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0],
    order: [2, 1, 0, 1, 3, 2, 1, 2, 0, 3],
    loops: 8,
  },
];

const freq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class Chiptune {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextTime = 0;
  private song: Song = SONGS[0];
  private vol = 1;
  private muted = false;
  playing = false;
  onEnded: (() => void) | null = null;

  get total() { return this.song.loops * 64; }
  get stepDur() { return 60 / this.song.bpm / 4; }
  get position() { return { cur: this.step * this.stepDur, dur: this.total * this.stepDur }; }

  load(i: number) {
    this.stop();
    this.song = SONGS[i % SONGS.length];
    this.step = 0;
  }

  private ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.vol * 0.55;
    // gentle compressor keeps it loud and even without clipping
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 0.5;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  /** Call from a click/tap/keypress so browsers allow sound later. */
  unlock() {
    this.ensure();
    if (this.ctx && this.ctx.state === "suspended") void this.ctx.resume();
  }

  setVolume(v: number) { this.vol = v; this.apply(); }
  setMuted(m: boolean) { this.muted = m; this.apply(); }
  private apply() { if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : this.vol * 0.55, this.ctx.currentTime, 0.01); }

  async play() {
    this.ensure();
    const ctx = this.ctx!;
    if (ctx.state === "suspended") await ctx.resume();
    if (this.playing) return;
    this.playing = true;
    this.nextTime = ctx.currentTime + 0.06;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }
  pause() {
    this.playing = false;
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
  }
  stop() { this.pause(); this.step = 0; }
  seek(f: number) { this.step = Math.max(0, Math.min(this.total - 1, Math.floor(f * this.total))); }

  private schedule() {
    const ctx = this.ctx!;
    while (this.nextTime < ctx.currentTime + 0.12) {
      if (this.step >= this.total) {
        this.pause();
        this.step = 0;
        this.onEnded?.();
        return;
      }
      this.playStep(this.step, this.nextTime);
      this.nextTime += this.stepDur;
      this.step++;
    }
  }

  private tone(type: OscillatorType, f: number, t: number, dur: number, gain: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(gain * 0.55, t + dur * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private hit(kind: "kick" | "snare" | "hat", t: number) {
    const ctx = this.ctx!;
    if (kind === "kick") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(this.master!);
      o.start(t);
      o.stop(t + 0.18);
      return;
    }
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = kind === "hat" ? "highpass" : "bandpass";
    f.frequency.value = kind === "hat" ? 7000 : 1800;
    const g = ctx.createGain();
    const len = kind === "hat" ? 0.04 : 0.14;
    g.gain.setValueAtTime(kind === "hat" ? 0.22 : 0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(this.master!);
    src.start(t);
    src.stop(t + len + 0.02);
  }

  private playStep(step: number, t: number) {
    const s = this.song;
    const loop = Math.floor(step / 64);
    const bar = Math.floor((step % 64) / 16);
    const i = step % 16;
    const d = this.stepDur;
    // bass: 8ths, root / octave
    if (i % 2 === 0) this.tone("triangle", freq(s.bassRoots[bar] + (i % 4 === 2 ? 12 : 0)), t, d * 1.8, 0.42);
    // lead: rhythm + chord tones; up an octave on alternate loops, rests on intro loop's first bar
    if (s.rhythm[i] && !(loop === 0 && bar === 0)) {
      const hitIdx = s.rhythm.slice(0, i + 1).reduce((a, b) => a + b, 0) - 1 + bar;
      const note = s.chords[bar][s.order[hitIdx % s.order.length]] + (loop % 2 === 1 ? 12 : 0);
      this.tone("square", freq(note), t, d * 1.6, 0.14);
    }
    // arpeggio shimmer on later loops
    if (loop >= 2 && i % 4 === 1) this.tone("square", freq(s.chords[bar][(i >> 2) % 4] + 12), t, d * 0.8, 0.05);
    // drums
    if (i === 0 || i === 8 || (i === 10 && bar % 2 === 1)) this.hit("kick", t);
    if (i === 4 || i === 12) this.hit("snare", t);
    if (i % 2 === 0 && loop > 0) this.hit("hat", t);
  }
}
