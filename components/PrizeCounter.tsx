"use client";

import { useEffect, useRef, useState } from "react";

/** Game-poster style prize pool: crown, plank title, chunky 3D amount (counts up), scroll subtitle, pixel coins. */
export default function PrizeCounter({ value, label, sub, suffix = "" }: { value: number; label: string; sub?: string; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(value); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), D = 1800;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / D);
        setN(Math.round(value * (1 - Math.pow(1 - k, 4))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return (
    <div className="pz" ref={ref}>
      <span className="pz-coins" aria-hidden="true">
        <i className="c1"><Coin /></i><i className="c2"><Coin /></i><i className="c3"><Coin /></i><i className="c4"><Coin /></i><i className="c5"><Coin /></i>
      </span>
      <Px map={CROWN} pal={CROWN_PAL} className="pz-crown" />
      <span className="pz-plank">{label}</span>
      <span className="pz-num" aria-label={`₹${value.toLocaleString("en-IN")}${suffix}`}>
        ₹{n.toLocaleString("en-IN")}<span className="pz-plus">{n === value ? suffix : ""}</span>
      </span>
      {sub && <span className="pz-scroll"><span>{sub}</span></span>}
      <Px map={STACK} pal={COIN_PAL} className="pz-stack" />
      <Px map={BAG} pal={BAG_PAL} className="pz-bag" />
    </div>
  );
}

function Px({ map, pal, className }: { map: string[]; pal: Record<string, string>; className?: string }) {
  const W = Math.max(...map.map((r) => r.length));
  return (
    <svg className={className} viewBox={`0 0 ${W} ${map.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {map.flatMap((row, y) => [...row].map((ch, x) => (pal[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={pal[ch]} /> : null)))}
    </svg>
  );
}

const COIN = [
  "...KKKKK...",
  "..KYYYYYK..",
  ".KYWWYYYOK.",
  "KYWYYYYYYOK",
  "KYWYYSYYYOK",
  "KYYYSSSYYOK",
  "KYYYYSYYYOK",
  "KYYYYYYYOOK",
  ".KOYYYYYOK.",
  "..KOOOOOK..",
  "...KKKKK...",
];
const COIN_PAL: Record<string, string> = { K: "#3a2400", Y: "#ffc61a", O: "#d98a00", W: "#fff6c9", S: "#fff1a1" };
function Coin() { return <Px map={COIN} pal={COIN_PAL} className="coin" />; }

const CROWN = [
  "K.....K.....K",
  "KY...KYK...YK",
  "KYY.KYYYK.YYK",
  "KYYYYYYYYYYYK",
  "KYYRYYBYYGYYK",
  "KYYYYYYYYYYYK",
  "KOOOOOOOOOOOK",
  "KKKKKKKKKKKKK",
];
const CROWN_PAL: Record<string, string> = { K: "#3a2400", Y: "#ffc61a", O: "#d98a00", R: "#e5484d", B: "#4ea3ff", G: "#2fbf5b" };

const STACK = [
  "....KKKKKK.........",
  "...KWYYYYOK........",
  "...KOOOOOOK.KKKKKK.",
  "...KWYYYYOKKWYYYYOK",
  "...KOOOOOOKKOOOOOOK",
  "KKKKKKYYYOKKWYYYYOK",
  "KWYYYYOOOOKKOOOOOOK",
  "KOOOOOOYYOKKWYYYYOK",
  "KWYYYYOOOOKKOOOOOOK",
  "KOOOOOOYYOKKWYYYYOK",
  "KWYYYYOOOOKKOOOOOOK",
  "KOOOOOOKKKKKKKKKKKK",
  "KKKKKKKK...........",
];
const BAG = [
  "....KKKKKK....",
  "...KTTTTTTK...",
  "....KTRRTK....",
  "...KKBBBBKK...",
  "..KBBBBBBBBK..",
  ".KBBBBDBBBBBK.",
  "KBBBBDDDDBBBBK",
  "KBBBBBDBBBBBBK",
  "KBBBBDDDDBBBBK",
  "KBBBBBDBBBBBDK",
  "KBBBBBBDBBBBDK",
  ".KBBBBBBBBBDK.",
  "..KKKKKKKKKK..",
];
const BAG_PAL: Record<string, string> = { K: "#3b2410", T: "#c9a06a", R: "#8a5a2b", B: "#d9a866", D: "#9c6a33" };
