/**
 * Pixel art → one SVG path per colour. Same-colour pixels on a row are merged into runs, so an image
 * that used to be thousands of <rect> elements becomes a handful of <path> elements (much smaller
 * HTML, far fewer DOM nodes, identical look with shape-rendering: crispEdges).
 */
export type Cell = { x: number; y: number; c: string; w?: number; h?: number; o?: number };

const E = 0.02;

export function pathsByColor(cells: Cell[]): { c: string; o?: number; d: string }[] {
  const groups = new Map<string, Cell[]>();
  for (const p of cells) {
    const k = `${p.c}|${p.o ?? 1}`;
    let g = groups.get(k);
    if (!g) groups.set(k, (g = []));
    g.push(p);
  }
  const out: { c: string; o?: number; d: string }[] = [];
  for (const [k, list] of groups) {
    const [c, o] = k.split("|");
    // merge horizontal runs of unit cells on the same row; wider/taller cells are emitted as-is
    const unit = list.filter((p) => (p.w ?? 1) === 1 && (p.h ?? 1) === 1).sort((a, b) => a.y - b.y || a.x - b.x);
    const parts: string[] = [];
    for (let i = 0; i < unit.length; ) {
      const s = unit[i];
      let j = i + 1;
      while (j < unit.length && unit[j].y === s.y && unit[j].x === unit[j - 1].x + 1) j++;
      parts.push(`M${s.x} ${s.y}h${j - i + E}v${1 + E}h-${j - i + E}z`); // tiny overlap: no hairline seams when scaled
      i = j;
    }
    for (const p of list) if ((p.w ?? 1) !== 1 || (p.h ?? 1) !== 1) parts.push(`M${p.x} ${p.y}h${p.w ?? 1}v${p.h ?? 1}h-${p.w ?? 1}z`);
    out.push({ c, o: +o === 1 ? undefined : +o, d: parts.join("") });
  }
  return out;
}
