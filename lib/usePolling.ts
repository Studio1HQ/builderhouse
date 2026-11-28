"use client";

import { useEffect } from "react";

/**
 * Polls `fn` every `ms`, but only while the tab is visible (no load from
 * background tabs) and with jitter so thousands of clients don't sync up.
 */
export function usePolling(fn: () => void, ms: number, deps: unknown[] = []) {
  useEffect(() => {
    let id: number | null = null;
    const start = () => {
      if (id !== null) return;
      fn();
      id = window.setInterval(fn, ms + Math.floor(Math.random() * ms * 0.2));
    };
    const stop = () => { if (id !== null) { clearInterval(id); id = null; } };
    const onVis = () => (document.hidden ? stop() : start());
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
