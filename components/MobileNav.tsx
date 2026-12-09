"use client";

import { LOGIN_URL, REGISTER_URL } from "@/lib/launch";
import { useEffect, useRef, useState } from "react";

/** Phone/tablet menu for the landing page: section links, the account actions and Discord. */
export default function MobileNav({ links, open: regOpen, discord }: { links: [string, string][]; open: boolean; discord: string }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className={`mnav${open ? " is-open" : ""}`} ref={root}>
      <button type="button" className="mnav-btn" aria-expanded={open} aria-controls="mnav-panel" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 9 7" shapeRendering="crispEdges" aria-hidden="true">
          {open
            ? <path d="M1 0h1v1H1zM7 0h1v1H7zM2 1h1v1H2zM6 1h1v1H6zM3 2h1v1H3zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM5 4h1v1H5zM2 5h1v1H2zM6 5h1v1H6zM1 6h1v1H1zM7 6h1v1H7z" fill="currentColor" />
            : <path d="M0 0h9v1H0zM0 3h9v1H0zM0 6h9v1H0z" fill="currentColor" />}
        </svg>
      </button>
      {open && (
        <nav className="mnav-panel" id="mnav-panel" aria-label="Menu">
          {links.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{l}</a>)}
          <span className="mnav-sep" />
          {regOpen ? (
            <div className="mnav-cta">
              <a href={LOGIN_URL} className="btn btn-glass btn-sm" onClick={() => setOpen(false)}>Log in</a>
              <a href={REGISTER_URL} className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Register</a>
            </div>
          ) : (
            <div className="mnav-cta">
              <span className="mnav-note">Registrations opening soon</span>
              <a href="#updates" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Join the waitlist</a>
            </div>
          )}
          {discord && <a href={discord} target="_blank" rel="noopener noreferrer" className="mnav-discord">Join the Discord ↗</a>}
        </nav>
      )}
    </div>
  );
}
