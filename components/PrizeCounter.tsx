"use client";

import { useEffect, useRef, useState } from "react";

/** Counts up to `value` (₹, Indian grouping) once it scrolls into view. */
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
    <div className="prize" ref={ref}>
      <span className="prize-coins" aria-hidden="true"><i className="c1"><Coin /></i><i className="c2"><Coin /></i><i className="c3"><Coin /></i><i className="c4"><Coin /></i></span>
      <span className="prize-label"><Coin />{label}</span>
      <span className="prize-num" aria-label={`₹${value.toLocaleString("en-IN")}${suffix}`}>₹{n.toLocaleString("en-IN")}<span className="prize-plus">{n === value ? suffix : ""}</span></span>
      {sub && <span className="prize-sub">{sub}</span>}
    </div>
  );
}

/* Spinning pixel coin (classic scaleX spin, stepped for a pixel feel). */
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
const PAL: Record<string, string> = { K: "#3a2400", Y: "#ffc61a", O: "#d98a00", W: "#fff6c9", S: "#fff1a1" };
function Coin() {
  return (
    <svg className="coin" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
      {COIN.flatMap((row, y) => [...row].map((ch, x) => (PAL[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={PAL[ch]} /> : null)))}
    </svg>
  );
}
