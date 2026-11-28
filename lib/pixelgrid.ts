// Tiny pixel-grid toolkit for canvas art: build grids, add die-cut borders, draw.
export type Grid = { W: number; H: number; cells: (string | null)[] };

export const grid = (W: number, H: number): Grid => ({ W, H, cells: Array(W * H).fill(null) });
export const at = (g: Grid, x: number, y: number) => (x < 0 || y < 0 || x >= g.W || y >= g.H ? null : g.cells[y * g.W + x]);
export const set = (g: Grid, x: number, y: number, c: string | null) => { if (x >= 0 && y >= 0 && x < g.W && y < g.H) g.cells[y * g.W + x] = c; };

export function fromMap(map: string[], pal: Record<string, string>): Grid {
  const W = Math.max(...map.map((r) => r.length)), H = map.length;
  const g = grid(W, H);
  map.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) set(g, x, y, pal[ch]); }));
  return g;
}
export function fromPx(px: { x: number; y: number; c: string }[], W: number, H: number): Grid {
  const g = grid(W, H);
  px.forEach((p) => set(g, p.x, p.y, p.c));
  return g;
}

/** Outline every filled shape with `color` (1 cell). */
export function outline(src: Grid, color: string): Grid {
  const g = grid(src.W + 2, src.H + 2);
  for (let y = 0; y < src.H; y++) for (let x = 0; x < src.W; x++) set(g, x + 1, y + 1, at(src, x, y));
  const filled = (x: number, y: number) => at(g, x, y) !== null;
  const out = { ...g, cells: [...g.cells] };
  for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) {
    if (filled(x, y)) continue;
    if (filled(x + 1, y) || filled(x - 1, y) || filled(x, y + 1) || filled(x, y - 1)) set(out, x, y, color);
  }
  return out;
}

/** Sticker die-cut: dark outline, thick white border, faint cut line. */
export function dieCut(src: Grid, white = 2): Grid {
  let g = outline(src, "#1b1430");
  for (let i = 0; i < white; i++) g = outline(g, "#ffffff");
  // round the corners of the white border a little
  return outline(g, "rgba(0,0,0,0.12)");
}

export function draw(ctx: CanvasRenderingContext2D, g: Grid, x: number, y: number, cell: number) {
  for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) {
    const c = g.cells[j * g.W + i];
    if (!c) continue;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x + i * cell), Math.round(y + j * cell), Math.ceil(cell), Math.ceil(cell));
  }
}

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** Shaded pixel sphere with an optional surface function. */
export function sphere(r: number, color: (nx: number, ny: number, lv: number, x: number, y: number) => string): Grid {
  const D = r * 2 + 1, g = grid(D, D);
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
    const nx = (x - r) / (r + 0.5), ny = (y - r) / (r + 0.5), rr = nx * nx + ny * ny;
    if (rr > 1) continue;
    const nz = Math.sqrt(1 - rr);
    const sh = -0.55 * nx - 0.6 * ny + 0.58 * nz;
    const lv = Math.max(0, Math.min(3, Math.floor((0.15 + 0.85 * sh) * 3.6 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.7)));
    set(g, x, y, color(nx, ny, lv, x, y));
  }
  return g;
}
