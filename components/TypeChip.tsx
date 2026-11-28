"use client";

import { useEffect, useState } from "react";

/** Static status pill; the message slides up to the next one every few seconds. */
export default function TypeChip({ lines }: { lines: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % lines.length), 2800);
    return () => clearInterval(id);
  }, [lines.length]);
  return (
    <span className="chip ticker-chip" aria-label={lines.join(". ")}>
      <span className="chip-dot" aria-hidden="true" />
      <span className="ticker" aria-hidden="true">
        <span key={i} className="ticker-line">{lines[i]}</span>
      </span>
    </span>
  );
}
