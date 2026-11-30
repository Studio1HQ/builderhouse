"use client";

import { useEffect, useMemo, useState } from "react";
import PixelLogo from "@/components/PixelLogo";

/**
 * Launch preloader (homepage, every full page load):
 *  - the logo assembles pixel by pixel and the bar/percentage start animating
 *    with pure CSS, so progress is visible even before JavaScript hydrates;
 *  - once the page has really loaded (window load + fonts, min 1.4 s) JS
 *    completes it to 100% and the screen breaks into pixel blocks.
 *  - a CSS failsafe removes it after 10 s no matter what.
 */
const COLS = 14, ROWS = 8;
let shownThisLoad = false; // module flag: only on a real page load, not client-side navigation

export default function Preloader() {
  const [phase, setPhase] = useState<"load" | "done" | "reveal" | "off">(shownThisLoad ? "off" : "load");
  const delays = useMemo(() => {
    let s = 4242;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: COLS * ROWS }, () => Math.round(rnd() * 420));
  }, []);

  useEffect(() => {
    if (phase === "off") return;
    shownThisLoad = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPhase("off"); window.dispatchEvent(new Event("bh-preloader-done")); return; }
    document.documentElement.classList.add("is-booting");
    const t0 = performance.now();
    const timers: number[] = [];
    const pageLoaded = new Promise<void>((res) => {
      if (document.readyState === "complete") res();
      else window.addEventListener("load", () => res(), { once: true });
    });
    const fonts = document.fonts?.ready ?? Promise.resolve();
    Promise.all([pageLoaded, fonts]).then(() => {
      const wait = Math.max(0, 1400 - (performance.now() - t0));
      timers.push(window.setTimeout(() => setPhase("done"), wait));
      timers.push(window.setTimeout(() => setPhase("reveal"), wait + 250));
      timers.push(window.setTimeout(() => { setPhase("off"); document.documentElement.classList.remove("is-booting"); window.dispatchEvent(new Event("bh-preloader-done")); }, wait + 1000));
    });
    return () => { timers.forEach(clearTimeout); document.documentElement.classList.remove("is-booting"); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "off") return null;
  return (
    <div className={`preloader ph-${phase}`} role="status" aria-label="Loading Builder House">
      <div className="pl-tiles" aria-hidden="true">
        {delays.map((d, i) => <i key={i} style={{ transitionDelay: `${d}ms` }} />)}
      </div>
      <div className="pl-sky" aria-hidden="true">
        <span className="pl-st s1" /><span className="pl-st s2" /><span className="pl-st s3" />
        <i className="pl-shoot m1" /><i className="pl-shoot m2" /><i className="pl-shoot m3" />
      </div>
      <div className="pl-stage">
        <div className="pl-inner">
          <PixelLogo variant="stacked" assemble className="pl-logo" />
          <div className="pl-track" aria-hidden="true"><span className="pl-fill" /></div>
          <div className="pl-meta" aria-hidden="true">
            <span className="pl-pct" />
          </div>
        </div>
      </div>
    </div>
  );
}
