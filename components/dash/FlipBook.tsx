"use client";

import { useEffect, useState } from "react";
import PixelLogo from "@/components/PixelLogo";
import { CHAPTERS } from "@/components/dash/Handbook";

type Page = { kind: "cover" } | { kind: "chapter"; i: number } | { kind: "back" };
const PAGES: Page[] = [{ kind: "cover" }, ...CHAPTERS.map((_, i) => ({ kind: "chapter" as const, i })), { kind: "back" }];

function PageView({ page, n }: { page: Page; n: number }) {
  if (page.kind === "cover") {
    return (
      <div className="fb-page fb-cover">
        <PixelLogo variant="stacked" className="fb-cover-logo" />
        <span className="fb-cover-t">Builder Handbook</span>
        <span className="fb-cover-s">Builder House 2027 · by Studio1</span>
        <span className="fb-cover-ed">Edition ’27 · Pre-launch</span>
      </div>
    );
  }
  if (page.kind === "back") {
    return (
      <div className="fb-page fb-back">
        <PixelLogo className="fb-back-logo" year />
        <p>See you on the launch pad.</p>
        <span>A Studio1 event</span>
      </div>
    );
  }
  const c = CHAPTERS[page.i];
  return (
    <div className="fb-page">
      <div className="fb-run"><span>Builder House 2027</span><span>by Studio1</span></div>
      <span className="hb-chno">Chapter {String(page.i + 1).padStart(2, "0")}</span>
      <h2 className="fb-h">{c.t}</h2>
      <div className="hb-body fb-body">{c.body}</div>
      <div className="fb-folio">{n}</div>
    </div>
  );
}

/** Centred book with a realistic 3D page-turn. Arrow keys, buttons or the chapter menu turn pages. */
export default function FlipBook() {
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState<{ from: number; to: number; dir: "next" | "prev" } | null>(null);

  const go = (to: number) => {
    if (flip || to === idx || to < 0 || to >= PAGES.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setIdx(to); return; }
    setFlip({ from: idx, to, dir: to > idx ? "next" : "prev" });
  };
  const done = () => { if (flip) { setIdx(flip.to); setFlip(null); } };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea, select")) return;
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const base = flip ? (flip.dir === "next" ? flip.to : flip.from) : idx;
  const leaf = flip ? (flip.dir === "next" ? flip.from : flip.to) : null;
  const target = flip ? flip.to : idx;
  const chapterOf = (p: number) => { const pg = PAGES[p]; return pg.kind === "chapter" ? pg.i : -1; };

  return (
    <div className="fb">
      <div className="fb-toc">
        <select
          className="field fb-select" aria-label="Jump to chapter"
          value={chapterOf(target)}
          onChange={(e) => { const i = parseInt(e.target.value, 10); go(i < 0 ? 0 : i + 1); }}
        >
          <option value={-1}>Cover</option>
          {CHAPTERS.map((c, i) => <option key={c.id} value={i}>{String(i + 1).padStart(2, "0")} · {c.t}</option>)}
        </select>
      </div>

      <div className="fb-stage">
        <div className="fb-book">
          <div className="fb-edges" aria-hidden="true" />
          <div className="fb-sheet"><PageView page={PAGES[base]} n={base} /></div>
          {leaf !== null && flip && (
            <div className={`fb-leaf ${flip.dir}`} onAnimationEnd={(e) => { if (e.target === e.currentTarget) done(); }}>
              <div className="fb-front"><PageView page={PAGES[leaf]} n={leaf} /></div>
              <div className="fb-backside" />
            </div>
          )}
          <div className="fb-spine" aria-hidden="true" />
        </div>
      </div>

      <div className="fb-ctrl">
        <button type="button" className="btn btn-glass btn-sm" onClick={() => go(idx - 1)} disabled={idx === 0 || !!flip}>Previous</button>
        <span className="fb-count">{target + 1} / {PAGES.length}</span>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => go(idx + 1)} disabled={idx === PAGES.length - 1 || !!flip}>Next page</button>
      </div>
    </div>
  );
}
