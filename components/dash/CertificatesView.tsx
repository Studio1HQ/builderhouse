"use client";

import { useEffect, useState } from "react";
import { BADGES, CERTS, canvasToBlob, downloadCanvas, drawBadge, drawCertificate, type BadgeKind, type CertKind } from "@/lib/certs";

/** An award issued by the organisers (from the database). Only these are drawn or downloadable. */
export type IssuedAward = { id: string; kind: CertKind; name: string; issued_at: string };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const BADGE_FOR: Record<BadgeKind, CertKind> = { participant: "participation", finalist: "finalist", top10: "top10", runner2: "runner2", runner1: "runner1", winner: "winner" };
const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function LockMark() {
  return (
    <svg viewBox="0 0 7 8" shapeRendering="crispEdges" className="aw-lock" aria-hidden="true">
      <path d="M2 0h3v1H2zM1 1h1v2H1zM5 1h1v2H5zM0 3h7v5H0z" fill="currentColor" />
      <path d="M3 5h1v1H3z" fill="#111115" />
    </svg>
  );
}

/**
 * Shows a rendered certificate/badge without exposing a copyable <img>: painted as a background,
 * right-click, drag and long-press are blocked, so the only way to get the file is Download.
 */
function Protected({ src, label }: { src: string; label: string }) {
  return (
    <div className="aw-img" role="img" aria-label={label} style={{ backgroundImage: `url(${src})` }}
      onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()} />
  );
}

/** Placeholder shown until the organisers issue the award. Nothing personal is rendered. */
function Locked({ title, unlock, accent, shape }: { title: string; unlock: string; accent: string; shape: "cert" | "badge" }) {
  return (
    <div className={`aw-locked aw-${shape}`} style={{ ["--ac" as string]: accent }}>
      <span className="aw-lock-ring"><LockMark /></span>
      <b>{title}</b>
      <span>Issued {unlock.replace(/^After/, "after")}</span>
    </div>
  );
}

export default function CertificatesView({ awards: issued, preview = null }: { awards: IssuedAward[]; preview?: string | null }) {
  // organiser preview: every award not yet issued is shown with the organiser's name and no ID
  const awards: IssuedAward[] = preview
    ? CERTS.map((c) => issued.find((a) => a.kind === c.kind) ?? { id: "", kind: c.kind, name: preview, issued_at: "" })
    : issued;
  const byKind = new Map(awards.map((a) => [a.kind, a]));
  const when = (a: IssuedAward) => (a.id ? `Issued ${day(a.issued_at)}` : "Organiser preview");
  const [imgs, setImgs] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const out: Record<string, string> = {};
      for (const a of awards) out[`c:${a.kind}`] = (await drawCertificate(a.kind, a.name, false, a.id)).toDataURL("image/png");
      for (const b of BADGES) {
        const a = byKind.get(BADGE_FOR[b.kind]);
        if (a) out[`b:${b.kind}`] = (await drawBadge(b.kind, a.name, false, a.id)).toDataURL("image/png");
      }
      if (alive) setImgs(out);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awards]);

  const dlCert = async (a: IssuedAward) => downloadCanvas(await drawCertificate(a.kind, a.name, false, a.id), `builder-house-2027-${a.kind}-certificate-${slug(a.name)}.png`);
  const dlBadge = async (k: BadgeKind, a: IssuedAward) => downloadCanvas(await drawBadge(k, a.name, false, a.id), `builder-house-2027-${k}-badge-${slug(a.name)}.png`);
  const shareBadge = async (k: BadgeKind, a: IssuedAward) => {
    setNote("");
    const blob = await canvasToBlob(await drawBadge(k, a.name, false, a.id));
    if (!blob) return;
    const file = new File([blob], `builder-house-2027-${k}-badge.png`, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    const text = "My Builder House 2027 badge, a hackathon by Studio1.";
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file], text }); } catch { /* cancelled */ }
    } else {
      await dlBadge(k, a);
      setNote("Badge saved. Attach it to your post on LinkedIn, X or Instagram.");
    }
  };

  return (
    <div className="dstack">
      {preview && (
        <div className="aw-banner" role="note">
          <b>Organiser preview</b>
          <span>You can see and download every certificate and badge. Participants only see the ones you issue from the admin panel&apos;s Awards page; the rest stay locked.</span>
        </div>
      )}
      <section className="dc">
        <header className="dc-h">
          <span className="dc-t">Certificates</span>
          <span className="dsmall">Issued by the organisers after each stage. Every certificate carries an ID anyone can verify.</span>
        </header>
        <div className="certs">
          {CERTS.map((c) => {
            const a = byKind.get(c.kind);
            return (
              <article key={c.kind} className={`certc${a ? "" : " is-locked"}`}>
                <div className="certc-img">
                  {!a ? <Locked title={c.title} unlock={c.unlock} accent={c.accent} shape="cert" />
                    : imgs[`c:${c.kind}`] ? (
                      <Protected src={imgs[`c:${c.kind}`]} label={`${c.title} certificate for ${a.name}`} />
                    ) : <span className="certc-load" />}
                </div>
                <div className="aw-foot">
                  <div className="aw-meta">
                    <b>{c.title}</b>
                    <span>{a ? when(a) : "Not issued yet"}</span>
                  </div>
                  {a
                    ? <button type="button" className="btn btn-primary btn-sm" onClick={() => dlCert(a)}>Download</button>
                    : <span className="aw-state">Locked</span>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="dc">
        <header className="dc-h">
          <span className="dc-t">Rank badges</span>
          <span className="dsmall">Share them on LinkedIn, X and Instagram once they are issued.</span>
        </header>
        <div className="badges">
          {BADGES.map((b) => {
            const a = byKind.get(BADGE_FOR[b.kind]);
            return (
              <article key={b.kind} className={`badgec${a ? "" : " is-locked"}`}>
                <div className="badgec-img">
                  {!a ? <Locked title={b.title} unlock={b.unlock} accent={b.c1} shape="badge" />
                    : imgs[`b:${b.kind}`] ? (
                      <Protected src={imgs[`b:${b.kind}`]} label={`${b.title} badge for ${a.name}`} />
                    ) : <span className="certc-load" />}
                </div>
                <div className="aw-meta aw-meta-pad">
                  <b>{b.title}</b>
                  <span>{a ? when(a) : "Not issued yet"}</span>
                </div>
                {a ? (
                  <div className="badgec-btns">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => dlBadge(b.kind, a)}>Download</button>
                    <button type="button" className="btn btn-glass btn-sm" onClick={() => shareBadge(b.kind, a)}>Share</button>
                  </div>
                ) : <span className="aw-state aw-state-block">Locked</span>}
              </article>
            );
          })}
        </div>
        <span className="share-note" role="status">{note}</span>
      </section>
    </div>
  );
}
