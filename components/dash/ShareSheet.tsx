"use client";

import { useEffect } from "react";

export type ShareTarget = { label: string; href?: string; onClick?: () => void; tone?: string };

/** Modal "Share to…" sheet. Each option opens the platform with the referral link. */
export default function ShareSheet({ open, onClose, title, targets, note }: { open: boolean; onClose: () => void; title: string; targets: ShareTarget[]; note?: string }) {
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.documentElement.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-wrap" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="sheet-scrim" aria-label="Close" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-h">
          <b>{title}</b>
          <button type="button" className="sheet-x" onClick={onClose} aria-label="Close">Close</button>
        </div>
        <div className="sheet-grid">
          {targets.map((t) =>
            t.href ? (
              <a key={t.label} href={t.href} target="_blank" rel="noopener noreferrer" className="sheet-opt" style={{ ["--t" as string]: t.tone || "#2a2a33" }}>
                <span className="sheet-dot" aria-hidden="true">{t.label.slice(0, 1)}</span>{t.label}
              </a>
            ) : (
              <button key={t.label} type="button" onClick={t.onClick} className="sheet-opt" style={{ ["--t" as string]: t.tone || "#2a2a33" }}>
                <span className="sheet-dot" aria-hidden="true">{t.label.slice(0, 1)}</span>{t.label}
              </button>
            )
          )}
        </div>
        {note && <p className="share-note" role="status">{note}</p>}
      </div>
    </div>
  );
}
