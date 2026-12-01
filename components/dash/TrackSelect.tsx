"use client";

import { useEffect, useId, useRef, useState } from "react";
import TrackGlyph, { TRACK_COLORS } from "@/components/TrackGlyph";

/**
 * Track dropdown with each track's pixel icon. A visually hidden <select required> keeps form
 * validation working; the visible part is a listbox with arrow keys, Enter/Space, Escape and type-to-jump.
 * Tracks come from the server (lib/tracks.ts); while they're hidden the list is empty.
 */
export default function TrackSelect({ tracks, value, onChange, disabled }: { tracks: { name: string; icon: string }[]; value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const opts = tracks.map((d, i) => ({ name: d.name, icon: d.icon, color: TRACK_COLORS[i % TRACK_COLORS.length] }));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, opts.findIndex((o) => o.name === value)));
  const root = useRef<HTMLDivElement>(null);
  const list = useId();
  const cur = opts.find((o) => o.name === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  const choose = (i: number) => { onChange(opts[i].name); setActive(i); setOpen(false); };
  const onKey = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) { setOpen(true); return; }
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length);
    } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (open) choose(active); else setOpen(true); }
    else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) {
      const i = opts.findIndex((o) => o.name.toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) setActive(i);
    }
  };

  return (
    <div className={`tsel${open ? " is-open" : ""}`} ref={root}>
      <select className="tsel-native" tabIndex={-1} aria-hidden="true" required value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        <option value="" disabled>{opts.length ? "Choose a track" : "Announced soon"}</option>
        {opts.map((o) => <option key={o.name} value={o.name}>{o.name}</option>)}
      </select>
      <button type="button" className="field tsel-btn" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={list} aria-label="Track"
        disabled={disabled || !opts.length} onClick={() => setOpen((o) => !o)} onKeyDown={onKey}>
        {cur ? <><TrackGlyph icon={cur.icon} color={cur.color} className="tsel-ico" /><span>{cur.name}</span></> : <span className="tsel-ph">{opts.length ? "Choose a track" : "Tracks are announced soon"}</span>}
        <svg className="tsel-chev" viewBox="0 0 7 4" shapeRendering="crispEdges" aria-hidden="true"><path d="M0 0h1v1H0zM6 0h1v1H6zM1 1h1v1H1zM5 1h1v1H5zM2 2h1v1H2zM4 2h1v1H4zM3 3h1v1H3z" fill="currentColor" /></svg>
      </button>
      {open && (
        <ul className="tsel-list" role="listbox" id={list}>
          {opts.map((o, i) => (
            <li key={o.name} role="option" aria-selected={o.name === value} className={`${i === active ? "is-active" : ""}${o.name === value ? " is-on" : ""}`}
              onPointerEnter={() => setActive(i)} onPointerDown={(e) => { e.preventDefault(); choose(i); }}>
              <TrackGlyph icon={o.icon} color={o.color} className="tsel-ico" />
              <span>{o.name}</span>
              {o.name === value && <svg viewBox="0 0 7 6" shapeRendering="crispEdges" className="tsel-tick" aria-hidden="true"><path d="M6 0h1v1H6zM5 1h1v1H5zM4 2h1v1H4zM0 3h1v1H0zM3 3h1v1H3zM1 4h1v1H1zM2 4h1v1H2z" fill="currentColor" /></svg>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
