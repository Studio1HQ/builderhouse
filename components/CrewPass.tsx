import PixelLogo from "@/components/PixelLogo";
import PixelStudio1 from "@/components/PixelStudio1";
import { Portrait } from "@/components/Sprites";

/** Colour themes for the crew pass (card on screen + downloaded PNG). */
export const PASS_THEMES = [
  { id: "ember", name: "Ember", a: "#ff7a1f", b: "#ff5a14", ink: "#1a0f06", hi: "#ff9b4d", bar: "#ffcf9e" },
  { id: "cobalt", name: "Cobalt", a: "#4ea3ff", b: "#1a7fe8", ink: "#06121f", hi: "#7dbaff", bar: "#cfe3ff" },
  { id: "mint", name: "Mint", a: "#5fd068", b: "#2fbf5b", ink: "#06150a", hi: "#8de494", bar: "#d9f7c9" },
  { id: "violet", name: "Violet", a: "#a98bff", b: "#7c4dff", ink: "#120a24", hi: "#c2adff", bar: "#e6dcff" },
  { id: "gold", name: "Gold", a: "#ffd84d", b: "#f5b700", ink: "#1a1300", hi: "#ffe58a", bar: "#fff3c4" },
  { id: "rose", name: "Rose", a: "#ff7aa8", b: "#e0457b", ink: "#1f0710", hi: "#ffa3c3", bar: "#ffe0ec" },
] as const;
export type PassTheme = (typeof PASS_THEMES)[number];

/** Deterministic barcode (bar widths 1–3, gaps 1–2) derived from the holder's name. */
export function barcode(seed: string, count = 28): { w: number; gap: number }[] {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const out: { w: number; gap: number }[] = [{ w: 2, gap: 1 }, { w: 1, gap: 1 }]; // start guard
  for (let i = 0; i < count; i++) { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; const v = h >>> 0; out.push({ w: 1 + (v % 3), gap: 1 + ((v >> 3) % 2) }); }
  out.push({ w: 1, gap: 1 }, { w: 2, gap: 0 }); // end guard
  return out;
}

/**
 * Crew pass (ID-card style): Builder House logo, portrait, name, team + role, Studio1 mark.
 * `avatar` 0 = male portrait, 1 = female portrait. `bg` sets the photo tile colour.
 */
export default function CrewPass({
  name = "Your Name", team = "", avatar = 0, bg = "#ff9b4d", photo = null, theme = PASS_THEMES[0],
}: { name?: string; team?: string; avatar?: number; bg?: string; photo?: string | null; theme?: PassTheme }) {
  const bars = barcode(`${name}|${team}`);
  const vars = { "--p-a": theme.a, "--p-b": theme.b, "--p-ink": theme.ink, "--p-hi": theme.hi, "--p-bar": theme.bar } as React.CSSProperties;
  return (
    <div className="pass2 pass3" style={vars}>
      <div className="p2-top">
        <PixelLogo year className="p2-logo" />
        <span className="p3-kind">Crew pass</span>
      </div>
      <div className="p2-art" style={{ background: bg }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="p2-photo" />
        ) : (
          <Portrait v={avatar} ink="#0b0b0f" paper="#f6f1e7" className="px p2-portrait" />
        )}
      </div>
      <div className="p2-name">{name}</div>
      <div className={`p3-team ${team ? "" : "is-empty"}`}>{team || "Team not registered"}</div>
      <div className="p2-foot p3-foot">
        <PixelStudio1 color={theme.ink} markColor={theme.ink} className="p2-s1" />
        <span className="p3-code">
          <svg viewBox={`0 0 ${bars.reduce((n, b) => n + b.w + b.gap, 0)} 20`} preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
            {bars.reduce<{ x: number; els: React.ReactNode[] }>((acc, b, i) => { acc.els.push(<rect key={i} x={acc.x} y={0} width={b.w} height={20} fill={theme.ink} />); acc.x += b.w + b.gap; return acc; }, { x: 0, els: [] }).els}
          </svg>
        </span>
      </div>
    </div>
  );
}
