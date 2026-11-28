"use client";

import { useEffect, useRef, useState } from "react";
import { textRuns, textWidth } from "@/components/PixelLogo";

/** Premium prize pool: pixel "PRIZE POOL +" label, big gold amount (counts up), tilted pixel coins. */
export default function PrizeCounter({ value, label, sub, suffix = "" }: { value: number; label: string; sub?: string; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [spin, setSpin] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSpin(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const chars = [...value.toLocaleString("en-IN")];
  let di = 0;

  const pixLabel = `${label.toUpperCase()} +`;
  return (
    <div className="pp" ref={ref}>
      <div className="pp-glow" aria-hidden="true" />
      <div className="pp-inner">
        <div className="pp-main">
          <PixelText text={pixLabel} className="pp-label" />
          <span className={`pp-num ${spin ? "is-spin" : ""}`} aria-label={`₹${value.toLocaleString("en-IN")}${suffix}`}>
            <span className="pp-ch" aria-hidden="true">₹</span>
            {chars.map((ch, i) => {
              if (!/\d/.test(ch)) return <span key={i} className="pp-ch" aria-hidden="true">{ch}</span>;
              const d = Number(ch), k = di++;
              return (
                <span key={i} className="reel" aria-hidden="true">
                  <span className="reel-strip" style={{ transform: spin ? `translate3d(0, -${(30 + d) * 100 / 40}%, 0)` : "translate3d(0, 0, 0)", transitionDelay: `${k * 90}ms` }}>
                    {Array.from({ length: 40 }, (_, j) => <span key={j}>{j % 10}</span>)}
                  </span>
                </span>
              );
            })}
            {suffix && <span className="pp-ch pp-suffix" aria-hidden="true" style={{ transitionDelay: `${di * 90 + 2200}ms` }}>{suffix}</span>}
          </span>
        </div>
        {sub && <span className="pp-sub">{sub}</span>}
        <span className="pp-coins" aria-hidden="true">
          <i className="k1"><Coin /></i><i className="k2"><Coin /></i><i className="k3"><Coin /></i><i className="k4"><Coin /></i><i className="k5"><Coin /></i>
        </span>
      </div>
    </div>
  );
}

function PixelText({ text, className }: { text: string; className?: string }) {
  const W = textWidth(text);
  return (
    <svg className={className} viewBox={`0 0 ${W} 7`} shapeRendering="crispEdges" role="img" aria-label={text}>
      {textRuns(text, 0, 0).map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w + 0.02} height={1.02} fill="currentColor" />)}
    </svg>
  );
}

const COIN = [
  "....KKKKKKK....",
  "..KKYYYYYYYKK..",
  ".KYYWWYYYYYYOK.",
  ".KYWWYYYYYYYOK.",
  "KYWYYYOOOYYYYOK",
  "KYWYYOYYYOYYYOK",
  "KYYYYOYYYYYYYOK",
  "KYYYYOOOOOYYYOK",
  "KYYYYYYYYOYYYOK",
  "KYYYYOYYYOYYOOK",
  "KYYYYYOOOYYYOOK",
  ".KYYYYYYYYYYOK.",
  ".KOYYYYYYYYOOK.",
  "..KKOOOOOOOKK..",
  "....KKKKKKK....",
];
const PAL: Record<string, string> = { K: "#5a3a00", Y: "#ffcf3a", O: "#d18f00", W: "#fff6c9" };
function Coin() {
  return (
    <svg className="pp-coin" viewBox="0 0 15 15" shapeRendering="crispEdges" aria-hidden="true">
      {COIN.flatMap((row, y) => [...row].map((ch, x) => (PAL[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={PAL[ch]} /> : null)))}
    </svg>
  );
}
