"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/components/dash/Handbook";
import { HandbookBack, HandbookCover, HandbookRunHead } from "@/components/dash/HandbookCover";
import { playPageTurn } from "@/lib/sfx";

/** Downloads the handbook PDF directly: the print layout builds it in a hidden frame and saves the file. */
function PdfButton() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const run = () => {
    if (busy) return;
    setBusy(true); setErr(false);
    const frame = document.createElement("iframe");
    frame.src = "/dashboard/handbook/print?export=1";
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    // kept inside the viewport (Chrome pauses rendering in off-screen frames), invisible and behind everything
    Object.assign(frame.style, { position: "fixed", left: "0", top: "0", width: "900px", height: "1300px", border: "0", opacity: "0", zIndex: "-1", pointerEvents: "none" });
    const finish = (ok: boolean) => {
      window.removeEventListener("message", onMsg);
      clearTimeout(timer);
      setBusy(false); setErr(!ok);
      setTimeout(() => frame.remove(), 1500); // let the download start before removing the frame
    };
    const onMsg = (e: MessageEvent) => { if (e.origin === window.location.origin && e.data?.type === "hb-pdf") finish(!!e.data.ok); };
    const timer = setTimeout(() => finish(false), 60000);
    window.addEventListener("message", onMsg);
    document.body.appendChild(frame);
  };
  return (
    <button type="button" className="btn btn-glass fb-pdf" onClick={run} disabled={busy} aria-live="polite">
      {busy ? "Preparing PDF…" : err ? "Try again" : "Download PDF"}
    </button>
  );
}

type Page = { kind: "cover" } | { kind: "chapter"; i: number } | { kind: "back" };
const PAGES: Page[] = [{ kind: "cover" }, ...CHAPTERS.map((_, i) => ({ kind: "chapter" as const, i })), { kind: "back" }];

function PageView({ page, n }: { page: Page; n: number }) {
  if (page.kind === "cover") {
    return <div className="fb-page fb-cover"><HandbookCover /></div>;
  }
  if (page.kind === "back") {
    return <div className="fb-page fb-back"><HandbookBack /></div>;
  }
  const c = CHAPTERS[page.i];
  return (
    <div className="fb-page">
      <HandbookRunHead />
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
    playPageTurn();
    setFlip({ from: idx, to, dir: to > idx ? "next" : "prev" });
  };
  // swipe to turn on touch screens
  const touch = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => { if (e.pointerType !== "mouse") touch.current = e.clientX; };
  const onUp = (e: React.PointerEvent) => {
    if (touch.current === null) return;
    const dx = e.clientX - touch.current; touch.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? idx + 1 : idx - 1);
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
        <PdfButton />
      </div>

      <div className="fb-stage" onPointerDown={onDown} onPointerUp={onUp}>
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
