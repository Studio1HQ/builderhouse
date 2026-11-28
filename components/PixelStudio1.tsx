"use client";

import { useEffect, useState } from "react";
import { studio1Lockup } from "@/lib/brand";
import type { Grid } from "@/lib/pixelgrid";

/** Pixel Studio1 lockup (mark + STUDIO1) as crisp SVG. */
export default function PixelStudio1({ color = "#ffffff", markColor = "#f97316", className }: { color?: string; markColor?: string; className?: string }) {
  const [g, setG] = useState<Grid | null>(null);
  useEffect(() => { studio1Lockup(color, markColor).then(setG); }, [color, markColor]);
  if (!g) return <span className={className} aria-label="Studio1" />;
  return (
    <svg className={className} viewBox={`0 0 ${g.W} ${g.H}`} shapeRendering="crispEdges" role="img" aria-label="Studio1">
      {g.cells.map((c, i) => (c ? <rect key={i} x={i % g.W} y={Math.floor(i / g.W)} width={1.02} height={1.02} fill={c} /> : null))}
    </svg>
  );
}
