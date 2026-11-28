import PixelLogo from "@/components/PixelLogo";
import PixelPlanet from "@/components/PixelPlanet";

/** Dotted pixel Milky Way: a diagonal band of stars, densest along its core, with warm and cool tints. */
const MILKY = (() => {
  let seed = 2027;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dots: { x: number; y: number; s: number; o: number; c: string }[] = [];
  const tints = ["#ffffff", "#ffffff", "#ffffff", "#cfe3ff", "#e6d6ff", "#ffe9c4"];
  for (let i = 0; i < 900; i++) {
    const t = rnd() * 1.3 - 0.15;                         // position along the band
    const spread = (rnd() + rnd() + rnd() - 1.5) / 1.5;    // ~gaussian across the band
    const wob = Math.sin(t * 7) * 2.2;
    const x = t * 100, y = 118 - t * 104 + spread * 15 + wob;
    if (x < 0 || x > 100 || y < 0 || y > 140) continue;
    const core = 1 - Math.min(1, Math.abs(spread));
    dots.push({ x: Math.round(x * 2) / 2, y: Math.round(y * 2) / 2, s: rnd() < 0.06 ? 1 : 0.5, o: 0.18 + core * 0.6 * rnd() + 0.1, c: tints[Math.floor(rnd() * tints.length)] });
  }
  // sparse field stars everywhere
  for (let i = 0; i < 140; i++) dots.push({ x: Math.round(rnd() * 200) / 2, y: Math.round(rnd() * 280) / 2, s: rnd() < 0.12 ? 1 : 0.5, o: 0.25 + rnd() * 0.5, c: "#ffffff" });
  return dots;
})();

function MilkyWay() {
  return (
    <svg className="hbc-milky" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
      <defs>
        <linearGradient id="hbc-band" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#5b3fa8" stopOpacity="0" />
          <stop offset="0.35" stopColor="#4a63c9" stopOpacity="0.28" />
          <stop offset="0.6" stopColor="#8a5bd1" stopOpacity="0.24" />
          <stop offset="1" stopColor="#2a3f8f" stopOpacity="0" />
        </linearGradient>
        <filter id="hbc-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <path d="M-10 132 C 20 112, 45 80, 60 62 S 95 18, 112 4 L 112 -14 C 92 6, 62 40, 46 58 S 10 100, -10 112 Z" fill="url(#hbc-band)" filter="url(#hbc-blur)" />
      {MILKY.map((d, i) => <rect key={i} x={d.x} y={d.y} width={d.s} height={d.s} fill={d.c} opacity={d.o} />)}
    </svg>
  );
}

/** Handbook cover art (flip-book + PDF): galaxy, planets, a rising pixel Earth, both logos. */
export function HandbookCover() {
  return (
    <div className="hbc hbc-galaxy">
      <MilkyWay />
      <div className="hbc-pl hbc-saturn" aria-hidden="true"><PixelPlanet kind="saturn" cells={30} speed={0.12} tilt={-0.24} className="px" /></div>
      <div className="hbc-pl hbc-jupiter" aria-hidden="true"><PixelPlanet kind="jupiter" cells={34} speed={0.14} className="px" /></div>
      <div className="hbc-pl hbc-neptune" aria-hidden="true"><PixelPlanet kind="neptune" cells={14} speed={0.2} className="px" /></div>
      <div className="hbc-pl hbc-mars" aria-hidden="true"><PixelPlanet kind="mars" cells={12} speed={0.25} className="px" /></div>
      <div className="hbc-pl hbc-moon" aria-hidden="true"><PixelPlanet kind="moon" cells={16} speed={0.05} className="px" /></div>
      <div className="hbc-top">
        <span className="hbc-kicker">Edition ’27</span>
        <span className="hbc-kicker">Kolkata · West Bengal</span>
      </div>
      <div className="hbc-main">
        <PixelLogo variant="stacked" className="hbc-logo" />
        <span className="hbc-title">The Builder Handbook</span>
        <span className="hbc-sub">Everything you need from registration to demo day.</span>
      </div>
      <div className="hbc-earth" aria-hidden="true">
        <PixelPlanet kind="earth" cells={120} speed={0.04} viewLat={18} startLon={20} light={[-0.3, 0.82, 0.48]} className="px" />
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
