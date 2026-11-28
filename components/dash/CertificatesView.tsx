"use client";

import { useEffect, useState } from "react";
import { BADGES, CERTS, canvasToBlob, downloadCanvas, drawBadge, drawCertificate, type BadgeKind, type CertKind } from "@/lib/certs";
import { Pill } from "@/components/dash/ui";

// Before the event nothing is earned; certificates still download clean (no watermark).
const EARNED: string[] = [];
const WATERMARK = false;
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default function CertificatesView({ name, isCaptain = true }: { name: string; isCaptain?: boolean }) {
  const [certImgs, setCertImgs] = useState<Record<string, string>>({});
  const [badgeImgs, setBadgeImgs] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const ci: Record<string, string> = {}, bi: Record<string, string> = {};
      for (const c of CERTS) ci[c.kind] = (await drawCertificate(c.kind, name, WATERMARK)).toDataURL("image/png");
      for (const b of BADGES) bi[b.kind] = (await drawBadge(b.kind, name, WATERMARK)).toDataURL("image/png");
      if (alive) { setCertImgs(ci); setBadgeImgs(bi); }
    })();
    return () => { alive = false; };
  }, [name]);

  const dlCert = async (k: CertKind) => downloadCanvas(await drawCertificate(k, name, WATERMARK), `builder-house-2027-${k}-certificate-${slug(name)}.png`);
  const dlBadge = async (k: BadgeKind) => downloadCanvas(await drawBadge(k, name, WATERMARK), `builder-house-2027-${k}-badge-${slug(name)}.png`);
  const shareBadge = async (k: BadgeKind) => {
    setNote("");
    const blob = await canvasToBlob(await drawBadge(k, name, WATERMARK));
    if (!blob) return;
    const file = new File([blob], `builder-house-2027-${k}-badge.png`, { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    const text = "My Builder House 2027 badge, a hackathon by Studio1.";
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file], text }); } catch { /* cancelled */ }
    } else {
      await dlBadge(k);
      setNote("Badge saved. Attach it to your post on LinkedIn, X or Instagram.");
    }
  };

  return (
    <div className="dstack">
      <section className="dc">
        <header className="dc-h">
          <span className="dc-t">Certificates</span>
          <span className="dsmall">{isCaptain ? "As team captain you can download certificates for your whole team." : "Download your certificates here."}</span>
        </header>
        <div className="certs">
          {CERTS.map((c) => {
            const earned = EARNED.includes(c.kind);
            return (
              <article key={c.kind} className="certc">
                <div className="certc-img">
                  {certImgs[c.kind] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={certImgs[c.kind]} alt={`${c.title} for ${name}`} />
                  ) : <span className="certc-load" />}
                </div>
                <div className="certc-meta">
                  <b>{c.title}</b>
                  <Pill tone={earned ? "done" : "lock"}>{earned ? "Earned" : c.unlock}</Pill>
                </div>
                <button type="button" className="btn btn-glass btn-sm" onClick={() => dlCert(c.kind)}>Download PNG</button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="dc">
        <header className="dc-h">
          <span className="dc-t">Rank badges</span>
          <span className="dsmall">Share them on LinkedIn, X and Instagram.</span>
        </header>
        <div className="badges">
          {BADGES.map((b) => {
            const earned = EARNED.includes(b.kind);
            return (
              <article key={b.kind} className="badgec">
                <div className="badgec-img">
                  {badgeImgs[b.kind] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={badgeImgs[b.kind]} alt={`${b.sub} badge`} />
                  ) : <span className="certc-load" />}
                </div>
                <div className="certc-meta"><b>{b.sub}</b><Pill tone={earned ? "done" : "lock"}>{earned ? "Earned" : b.unlock}</Pill></div>
                <div className="badgec-btns">
                  <button type="button" className="btn btn-glass btn-sm" onClick={() => dlBadge(b.kind)}>Download</button>
                  <button type="button" className="btn btn-glass btn-sm" onClick={() => shareBadge(b.kind)}>Share</button>
                </div>
              </article>
            );
          })}
        </div>
        <span className="share-note" role="status">{note}</span>
      </section>
    </div>
  );
}
