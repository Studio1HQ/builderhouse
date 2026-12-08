import { pathsByColor } from "@/lib/pixelPath";
// Builder House pixel logo: black-hole emblem + blocky wordmark. Ink = currentColor.

const GLYPHS: Record<string, string[]> = {
  "3": ["#####.", "....##", "....##", ".####.", "....##", "....##", "#####."],
  "4": ["##..##", "##..##", "##..##", "######", "....##", "....##", "....##"],
  "5": ["######", "##....", "#####.", "....##", "....##", "##..##", ".####."],
  "6": [".####.", "##....", "##....", "#####.", "##..##", "##..##", ".####."],
  "8": [".####.", "##..##", "##..##", ".####.", "##..##", "##..##", ".####."],
  "9": [".####.", "##..##", "##..##", ".#####", "....##", "....##", ".####."],
  ",": ["..", "..", "..", "..", "##", "##", "#."],
  "₹": ["######", "....##", "######", "....##", "####..", ".###..", "..###."],
  B: ["#####.", "##..##", "##..##", "#####.", "##..##", "##..##", "#####."],
  U: ["##..##", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
  I: ["######", "..##..", "..##..", "..##..", "..##..", "..##..", "######"],
  J: ["....##", "....##", "....##", "....##", "##..##", "##..##", ".####."],
  L: ["##....", "##....", "##....", "##....", "##....", "##....", "######"],
  D: ["#####.", "##..##", "##..##", "##..##", "##..##", "##..##", "#####."],
  E: ["######", "##....", "##....", "#####.", "##....", "##....", "######"],
  F: ["######", "##....", "##....", "#####.", "##....", "##....", "##...."],
  R: ["#####.", "##..##", "##..##", "#####.", "##.##.", "##..##", "##..##"],
  H: ["##..##", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
  O: [".####.", "##..##", "##..##", "##..##", "##..##", "##..##", ".####."],
  S: [".#####", "##....", "##....", ".####.", "....##", "....##", "#####."],
  "2": [".####.", "##..##", "....##", "...##.", "..##..", ".##...", "######"],
  "0": [".####.", "##..##", "##.###", "##.#.#", "###.##", "##..##", ".####."],
  "7": ["######", "....##", "...##.", "..##..", "..##..", "..##..", "..##.."],
  A: [".####.", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
  C: [".#####", "##....", "##....", "##....", "##....", "##....", ".#####"],
  G: [".#####", "##....", "##....", "##.###", "##..##", "##..##", ".####."],
  K: ["##..##", "##.##.", "####..", "###...", "####..", "##.##.", "##..##"],
  M: ["##...##", "###.###", "#######", "##.#.##", "##...##", "##...##", "##...##"],
  N: ["##..##", "###.##", "######", "##.###", "##..##", "##..##", "##..##"],
  P: ["#####.", "##..##", "##..##", "#####.", "##....", "##....", "##...."],
  T: ["######", "..##..", "..##..", "..##..", "..##..", "..##..", "..##.."],
  W: ["##...##", "##...##", "##...##", "##.#.##", "#######", "###.###", "##...##"],
  Y: ["##..##", "##..##", ".####.", "..##..", "..##..", "..##..", "..##.."],
  Z: ["######", "....##", "...##.", "..##..", ".##...", "##....", "######"],
  "+": ["......", "..##..", "..##..", "######", "..##..", "..##..", "......"],
  "1": ["..##..", ".###..", "..##..", "..##..", "..##..", "..##..", ".####."],
  "!": ["##", "##", "##", "##", "##", "..", "##"],
  ".": ["..", "..", "..", "..", "..", "..", "##"],
  " ": ["...", "...", "...", "...", "...", "...", "..."],
};

type Run = { x: number; y: number; w: number };
export function textRuns(text: string, ox: number, oy: number): Run[] {
  const out: Run[] = [];
  let x = ox;
  for (const ch of text) {
    const g = GLYPHS[ch];
    g.forEach((row, y) => {
      let i = 0;
      while (i < row.length) {
        if (row[i] !== "#") { i++; continue; }
        let w = 1;
        while (row[i + w] === "#") w++;
        out.push({ x: x + i, y: oy + y, w });
        i += w;
      }
    });
    x += g[0].length + 1;
  }
  return out;
}
/** Raw rows of one glyph ('#' = ink), for custom pixel renderers. */
export const glyphOf = (ch: string): string[] | undefined => GLYPHS[ch];

export const textWidth = (t: string) => [...t].reduce((a, ch) => a + GLYPHS[ch][0].length + 1, 0) - 1;

/** Black-hole emblem rasterised at any pixel size S. */
function emblem(S: number) {
  const c = S / 2, k = S / 25;
  const ink: { x: number; y: number }[] = [];
  const tilt = -0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (x + 0.5 - c) / k, dy = (y + 0.5 - c) / k, r = Math.hypot(dx, dy);
    if (r > 12.5) continue;
    if (r > 12.5 - Math.max(1.3, 1 / k)) { ink.push({ x, y }); continue; }
    const u = dx * ct + dy * st, v = (-dx * st + dy * ct) * 3.2;
    const rd = Math.hypot(u, v);
    const band = rd > 7.2 && rd < 10.8;
    const front = v > 0;
    if (r < 5.4) {
      if (band && front) { ink.push({ x, y }); continue; }
      if (front && rd > 5.8 && rd <= 7.2) continue;
      ink.push({ x, y });
      continue;
    }
    if (r < 6.8 && !(band && front)) continue;
    if (band) ink.push({ x, y });
  }
  return ink;
}
const EMBLEM_INLINE = emblem(13);
const EMBLEM_STACKED = emblem(25);

export default function PixelLogo({ className, variant = "inline", assemble = false, year = false }: { className?: string; variant?: "inline" | "stacked"; assemble?: boolean; year?: boolean }) {
  // assemble: each pixel fades in with a deterministic pseudo-random delay (used by the preloader)
  const asm = (x: number, y: number) => (assemble ? { className: "asm", style: { animationDelay: `${(((x * 73 + y * 151) % 97) / 97) * 900}ms` } } : {});
  const stacked = variant === "stacked";
  const S = stacked ? 25 : 13;
  const em = stacked ? EMBLEM_STACKED : EMBLEM_INLINE;
  const tx = S + (stacked ? 5 : 4);
  const lines = stacked ? ["BUILDER", "HOUSE 2027"] : [year ? "BUILDER HOUSE 2027" : "BUILDER HOUSE"];
  const W = tx + Math.max(...lines.map(textWidth));
  const ys = stacked ? [4, 14] : [3];
  // text runs tagged with their letter index, so the preloader can type whole letters (never half-drawn glyphs)
  let k = 0;
  const runs = lines.flatMap((l, i) => {
    let x = tx;
    return [...l].flatMap((ch) => {
      const rs = textRuns(ch, x, ys[i]).map((r) => ({ ...r, k }));
      x += GLYPHS[ch][0].length + 1;
      if (ch !== " ") k++;
      return rs;
    });
  });
  const letter = (n: number) => (assemble ? { className: "asm", style: { animationDelay: `${250 + n * 55}ms` } } : {});
  return (
    <svg className={className} viewBox={`0 0 ${W} ${S}`} shapeRendering="crispEdges" role="img" aria-label="Builder House 2027">
      {assemble ? em.map((p, i) => <rect key={`e${i}`} x={p.x} y={p.y} width={1.02} height={1.02} fill="currentColor" {...asm(p.x, p.y)} />)
        : <path d={pathsByColor(em.map((p) => ({ ...p, c: "c" })))[0]?.d} fill="currentColor" />}
      {runs.map((r, i) => <rect key={`t${i}`} x={r.x} y={r.y} width={r.w + 0.02} height={1.02} fill="currentColor" {...letter(r.k)} />)}
    </svg>
  );
}

/** Raw logo pixels (for drawing the logo onto a canvas, e.g. the crew-pass download). */
export function logoRects(variant: "inline" | "stacked" = "inline", year = false) {
  const stacked = variant === "stacked";
  const S = stacked ? 25 : 13;
  const em = stacked ? EMBLEM_STACKED : EMBLEM_INLINE;
  const tx = S + (stacked ? 5 : 4);
  const lines = stacked ? ["BUILDER", "HOUSE 2027"] : [year ? "BUILDER HOUSE 2027" : "BUILDER HOUSE"];
  const W = tx + Math.max(...lines.map(textWidth));
  const ys = stacked ? [4, 14] : [3];
  const rects = [...em.map((p) => ({ x: p.x, y: p.y, w: 1 })), ...lines.flatMap((l, i) => textRuns(l, tx, ys[i]))];
  return { W, H: S, rects };
}
