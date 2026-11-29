"use client";

import { useEffect } from "react";

/**
 * One rAF-driven scroll loop for the whole page:
 *  - [data-parallax="0.2"]  → translateY relative to viewport centre
 *  - [data-launch]          → rocket that climbs through its section as you scroll
 *  - [data-tone] sections   → sets <html data-nav="dark|light"> for the glass navbar
 *  - #altimeter             → altitude readout from orbit down to the grass
 */
export default function ScrollFX() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const par = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const launch = Array.from(document.querySelectorAll<HTMLElement>("[data-launch]"));
    const tones = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]"));
    const altVal = document.getElementById("alt-value");
    const altBar = document.getElementById("alt-marker");
    const altLabel = document.getElementById("alt-label");

    const fmtAlt = (p: number) => {
      // 0 → 400 km (orbit), 1 → 0 m (grass). Ease so the sky part reads in metres.
      const km = 400 * Math.pow(1 - p, 2.4);
      return km >= 1 ? `${km.toFixed(km >= 100 ? 0 : 1)} km` : `${Math.round(km * 1000)} m`;
    };
    const layer = (p: number) => (p < 0.3 ? "Orbit" : p < 0.5 ? "Thermosphere" : p < 0.7 ? "Stratosphere" : p < 0.9 ? "Sky" : "Ground");

    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;

      if (!reduce) {
        for (const el of par) {
          const s = parseFloat(el.dataset.parallax || "0");
          const host = el.parentElement!.getBoundingClientRect();
          const off = host.top + host.height / 2 - vh / 2;
          let ty = -off * s;
          // keep the object inside its own section, so the next section never slices it (clouds etc.)
          const sec = el.closest(".sec")?.getBoundingClientRect();
          if (sec) {
            const pad = 8;
            const minTy = sec.top + pad - host.top;
            const maxTy = sec.bottom - pad - host.bottom;
            if (maxTy >= minTy) ty = Math.min(maxTy, Math.max(minTy, ty));
          }
          el.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        }
        for (const el of launch) {
          const sec = el.parentElement!.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (vh - sec.top) / (sec.height + vh)));
          const travel = sec.height + 260;
          el.style.transform = `translate3d(0, ${(travel * (1 - p) - 200 - p * 160).toFixed(1)}px, 0) rotate(${(Math.sin(p * 9) * 2).toFixed(2)}deg)`;
        }
      }

      let tone = "dark";
      for (const s of tones) {
        const r = s.getBoundingClientRect();
        if (r.top <= 34 && r.bottom > 34) { tone = s.dataset.tone!; break; }
      }
      if (root.dataset.nav !== tone) root.dataset.nav = tone;

      const max = document.documentElement.scrollHeight - vh;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (altVal) altVal.textContent = fmtAlt(p);
      // altimeter colour + layer name come from the section behind it (viewport centre)
      let altTone = "dark", altLayer = layer(p);
      for (const sct of tones) {
        const r = sct.getBoundingClientRect();
        if (r.top <= vh / 2 && r.bottom > vh / 2) {
          altTone = sct.dataset.tone || "dark";
          altLayer = sct.dataset.layer || altLayer;
          // the lower part of the atmosphere section is already light sky
          if (sct.classList.contains("domains") && (vh / 2 - r.top) / r.height > 0.8) altTone = "dark";
          break;
        }
      }
      if (root.dataset.alt !== altTone) root.dataset.alt = altTone;
      if (altLabel) altLabel.textContent = altLayer;
      if (altBar) altBar.style.transform = `translateY(${(p * 100).toFixed(2)}%)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return null;
}
