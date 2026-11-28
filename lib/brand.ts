// Pixel versions of the brand: Studio1 mark + "STUDIO1" wordmark, and pixel text.
import { textRuns, textWidth } from "@/components/PixelLogo";
import { grid, set, type Grid } from "@/lib/pixelgrid";

/** Any uppercase text in the Builder House pixel lettering as a Grid. */
export function pixelText(text: string, color: string): Grid {
  const W = textWidth(text), g = grid(W, 7);
  textRuns(text, 0, 0).forEach((r) => { for (let i = 0; i < r.w; i++) set(g, r.x + i, r.y, color); });
  return g;
}

const markCache: Record<string, Promise<boolean[]>> = {};
/** Rasterise the Studio1 mark SVG to an N×N boolean mask (crisp pixel mark). */
function markMask(N: number): Promise<boolean[]> {
  const key = String(N);
  markCache[key] ??= new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = N; cv.height = N;
      const c = cv.getContext("2d")!;
      c.drawImage(im, 0, 0, N, N);
      const d = c.getImageData(0, 0, N, N).data;
      res(Array.from({ length: N * N }, (_, i) => d[i * 4 + 3] > 110));
    };
    im.onerror = () => res(Array(N * N).fill(false));
    im.src = "/studio1-mark-black.svg";
  });
  return markCache[key];
}

export async function studio1Mark(N: number, color: string, shade?: string): Promise<Grid> {
  const m = await markMask(N), g = grid(N, N);
  m.forEach((on, i) => { if (on) set(g, i % N, Math.floor(i / N), shade && (i % N) + Math.floor(i / N) > N ? shade : color); });
  return g;
}

/** Pixel lockup: Studio1 mark + "STUDIO1" wordmark, vertically centred. */
export async function studio1Lockup(color: string, markColor = "#f97316"): Promise<Grid> {
  const mark = await studio1Mark(11, markColor);
  const text = pixelText("STUDIO1", color);
  const gap = 3, W = mark.W + gap + text.W, H = mark.H;
  const g = grid(W, H);
  for (let y = 0; y < mark.H; y++) for (let x = 0; x < mark.W; x++) set(g, x, y, mark.cells[y * mark.W + x]);
  const oy = Math.floor((H - text.H) / 2);
  for (let y = 0; y < text.H; y++) for (let x = 0; x < text.W; x++) { const c = text.cells[y * text.W + x]; if (c) set(g, mark.W + gap + x, oy + y, c); }
  return g;
}
