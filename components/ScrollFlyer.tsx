"use client";

import { useEffect, useRef } from "react";

/**
 * Moves its child across the screen in step with scrolling: it enters from one side as its
 * section scrolls into view and exits the other side as the section leaves, with a gentle bob.
 */
export default function ScrollFlyer({ children, className, dir = 1 }: { children: React.ReactNode; className?: string; dir?: 1 | -1 }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const sec = el?.closest("section");
    if (!el || !sec) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, cur = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = sec.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -200 || r.top > vh + 200) return;
      // 0 → section top reaches the bottom of the viewport, 1 → section bottom leaves the top
      const target = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      cur = cur < 0 ? target : cur + (target - cur) * 0.08; // eased follow, so motion stays smooth
      const vw = window.innerWidth, wEl = el.offsetWidth;
      const p = dir === 1 ? cur : 1 - cur;
      const x = -wEl - 40 + p * (vw + wEl + 80);
      const bob = Math.sin(performance.now() / 700) * 4;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${bob.toFixed(1)}px, 0) scaleX(${dir})`;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dir]);
  return <div ref={ref} className={className} aria-hidden="true">{children}</div>;
}
