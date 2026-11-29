import { pathsByColor } from "@/lib/pixelPath";
import PixelLogo, { textRuns, textWidth } from "@/components/PixelLogo";
import PixelPlanet from "@/components/PixelPlanet";

/**
 * Dotted Milky Way: a gently curving diagonal band of fine star dots, densest along its core,
 * split by a darker dust lane, with a soft violet-blue glow underneath and sparse field stars.
 */
const MILKY = (() => {
  let seed = 2027;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;               // ~N(0, 0.58)
  const dots: { x: number; y: number; s: number; o: number; c: string }[] = [];
  const tints = ["#ffffff", "#ffffff", "#f2f4ff", "#dbe6ff", "#ece2ff", "#fff1dc"];
  const band = (t: number) => ({ x: t * 100, y: 124 - t * 112 + Math.sin(t * 3.2) * 6 });
  for (let i = 0; i < 2600; i++) {
    const t = rnd() * 1.2 - 0.1, c = band(t), off = gauss() * 13;
    const lane = Math.abs(off + Math.sin(t * 9) * 1.5) < 1.6 && rnd() < 0.75;   // dust lane: thin the core
    if (lane) continue;
    // offset perpendicular to the band direction (~45°)
    const x = c.x + off * 0.7, y = c.y + off * 0.7;
    if (x < 0 || x > 100 || y < 0 || y > 140) continue;
    const core = Math.max(0, 1 - Math.abs(off) / 14);
    dots.push({ x: Math.round(x * 4) / 4, y: Math.round(y * 4) / 4, s: rnd() < 0.04 ? 0.5 : 0.25, o: 0.12 + core * 0.55 * (0.4 + rnd() * 0.6), c: tints[Math.floor(rnd() * tints.length)] });
  }
  for (let i = 0; i < 180; i++) dots.push({ x: Math.round(rnd() * 400) / 4, y: Math.round(rnd() * 560) / 4, s: rnd() < 0.1 ? 0.5 : 0.25, o: 0.3 + rnd() * 0.5, c: "#ffffff" });
  return dots;
})();

// grouped by colour + (rounded) opacity → a few dozen paths instead of ~2,800 rects
const MILKY_PATHS = pathsByColor(MILKY.map((d) => ({ x: d.x, y: d.y, w: d.s, h: d.s, c: d.c, o: Math.round(d.o * 10) / 10 })));

export function MilkyWay() {
  return (
    <svg className="hbc-milky" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hbc-band" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#3b2f7a" stopOpacity="0" />
          <stop offset="0.3" stopColor="#3d4fa8" stopOpacity="0.22" />
          <stop offset="0.55" stopColor="#7b5cc4" stopOpacity="0.2" />
          <stop offset="0.8" stopColor="#2b3f86" stopOpacity="0.14" />
          <stop offset="1" stopColor="#1c2a5c" stopOpacity="0" />
        </linearGradient>
        <filter id="hbc-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <path d="M-14 138 C 18 118, 40 92, 54 70 S 88 22, 116 2 L 116 -22 C 86 0, 58 40, 42 62 S 8 104, -14 116 Z" fill="url(#hbc-band)" filter="url(#hbc-blur)" />
      <g shapeRendering="crispEdges">
        {MILKY_PATHS.map((g) => <path key={`${g.c}${g.o}`} d={g.d} fill={g.c} opacity={g.o} />)}
      </g>
    </svg>
  );
}

/** A line of text in the logo's pixel lettering. */
function PixelText({ text, className }: { text: string; className?: string }) {
  const runs = textRuns(text, 0, 0), W = textWidth(text);
  return (
    <svg className={className} viewBox={`0 0 ${W} 7`} shapeRendering="crispEdges" role="img" aria-label={text}>
      {runs.map((q, i) => <rect key={i} x={q.x} y={q.y} width={q.w + 0.02} height={1.02} fill="currentColor" />)}
    </svg>
  );
}

/** Handbook cover art (flip-book + PDF): galaxy, planets, a rising pixel Earth, both logos. */
export function HandbookCover() {
  return (
    <div className="hbc hbc-galaxy">
      <MilkyWay />
      <div className="hbc-pl hbc-saturn" aria-hidden="true"><PixelPlanet kind="saturn" cells={30} speed={0} tilt={-0.24} className="px" /></div>
      <div className="hbc-pl hbc-jupiter" aria-hidden="true"><PixelPlanet kind="jupiter" cells={34} speed={0} className="px" /></div>
      <div className="hbc-pl hbc-neptune" aria-hidden="true"><PixelPlanet kind="neptune" cells={14} speed={0} className="px" /></div>
      <div className="hbc-pl hbc-mars" aria-hidden="true"><PixelPlanet kind="mars" cells={12} speed={0} className="px" /></div>
      <div className="hbc-pl hbc-moon" aria-hidden="true"><PixelPlanet kind="moon" cells={16} speed={0} className="px" /></div>
      <div className="hbc-top">
        <PixelText text="EDITION 2027" className="hbc-edition" />
      </div>
      <div className="hbc-main">
        <PixelLogo variant="stacked" className="hbc-logo" />
        <span className="hbc-title">The Builder Handbook</span>
        <span className="hbc-sub">The official guide to Builder House 2027 by Studio1, from registration to demo day.</span>
      </div>
      <div className="hbc-earth" aria-hidden="true">
        <PixelPlanet kind="earth" cells={120} speed={0} viewLat={18} startLon={20} light={[-0.3, 0.82, 0.48]} className="px" />
      </div>
      <div className="hbc-foot">
        <span>Presented by</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="hbc-s1" />
      </div>
    </div>
  );
}

export function HandbookBack() {
  return (
    <div className="hbc hbc-back">
      <div className="hbc-stars" aria-hidden="true"><i className="a" /><i className="b" /><i className="c" /></div>
      <div className="hbc-main">
        <PixelLogo year className="hbc-logo-sm" />
        <span className="hbc-title hbc-title-sm">See you on the launch pad.</span>
        <span className="hbc-sub">Questions? Reach the crew from your dashboard.</span>
      </div>
      <div className="hbc-foot">
        <span>A Studio1 event</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="hbc-s1" />
      </div>
    </div>
  );
}

/** Running header for inner pages: Builder House mark left, Studio1 logo right. */
export function HandbookRunHead() {
  return (
    <div className="fb-run">
      <PixelLogo className="fb-run-logo" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/studio1-logo.svg" alt="Studio1" className="fb-run-s1" />
    </div>
  );
}
