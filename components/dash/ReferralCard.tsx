"use client";

import { useEffect, useState } from "react";
import { Card, Pill, Progress } from "@/components/dash/ui";
import { usePolling } from "@/lib/usePolling";
import { Sprite } from "@/components/Sprites";

// pixel goodies: sticker sheet, tee, hoodie
const STICKER = ["KKKKKKKKKK.", "KWWWWWWWWKK", "KWBBWWOOWWK", "KWBBWWOOWWK", "KWWWWWWWWWK", "KWGGWWYYWWK", "KWGGWWYYWWK", "KWWWWWWWWWK", "KKKKKKKKKKK"];
const TEE = ["..KKK.KKK..", ".KTTTKTTTK.", "KTTTTTTTTTK", "KTKTTTTTKTK", "KK.KTWTK.KK", "...KTWTK...", "...KTTTK...", "...KTTTK...", "...KKKKK..."];
const HOODIE = ["...KKKKK...", "..KHHHHHK..", ".KHHKKKHHK.", "KHHHKSKHHHK", "KHKHHHHHKHK", "KHKHHHHHKHK", "KK.KHWHK.KK", "...KHHHK...", "...KKKKK..."];
const TIERS: { n: number; t: string; d: string; map: string[]; pal: Record<string, string> }[] = [
  { n: 25, t: "Sticker pack", d: "Printed Builder House 2027 stickers", map: STICKER, pal: { K: "#1d1d1d", W: "#f5f5f7", B: "#1a7fe8", O: "#f97316", G: "#2fbf5b", Y: "#ffd21f" } },
  { n: 50, t: "Builder tee", d: "Limited Builder House 2027 T-shirt", map: TEE, pal: { K: "#1d1d1d", T: "#1a7fe8", W: "#ffffff" } },
  { n: 100, t: "Crew hoodie", d: "Hoodie + priority finale seating", map: HOODIE, pal: { K: "#1d1d1d", H: "#f97316", S: "#f2c9a0", W: "#ffffff" } },
];

/** Referral link, live counts from /api/referral, and goodies tiers. */
export default function ReferralCard({ code }: { code: string }) {
  const [site, setSite] = useState("");
  const [stats, setStats] = useState({ visits: 0, signups: 0 });
  const [note, setNote] = useState("");

  useEffect(() => setSite(window.location.origin), []);
  usePolling(() => {
    fetch(`/api/referral?code=${code}`).then((r) => r.json()).then((d) => d.ok && setStats({ visits: d.visits, signups: d.signups })).catch(() => {});
  }, 15000, [code]);

  const link = `${site}/?ref=${code}`;
  const next = TIERS.find((t) => stats.signups < t.n) ?? TIERS[TIERS.length - 1];
  const copy = async () => { try { await navigator.clipboard.writeText(link); setNote("Link copied."); } catch { setNote("Couldn't copy, select the link instead."); } };

  return (
    <Card title="Refer & earn goodies" icon="team" className="ref-card">
      <div className="ref-split">
      <div className="ref-l">
      <p className="dmuted">Share your link. Every friend who signs up through it counts towards goodies, and top referrers appear on the leaderboard.</p>
      <div className="ref-link">
        <code>{site ? link : "…"}</code>
        <button type="button" className="btn btn-glass btn-sm" onClick={copy}>Copy</button>
      </div>
      <div className="ref-stats">
        <div><b>{stats.visits}</b><span>Link visits</span></div>
        <div><b>{stats.signups}</b><span>Sign-ups</span></div>
        <div><b>{Math.max(0, next.n - stats.signups)}</b><span>To next reward</span></div>
      </div>
      <Progress value={Math.min(1, stats.signups / next.n)} label="Referral progress" />
      <span className="share-note" role="status">{note}</span>
      </div>
      <div className="ref-r">
      <span className="ref-r-h">Goodies</span>
      <ul className="ref-tiers">
        {TIERS.map((t) => (
          <li key={t.n} className={stats.signups >= t.n ? "done" : ""}>
            <span className="ref-ico" aria-hidden="true"><Sprite map={t.map} pal={t.pal} className="ref-ico-px" /></span>
            <div><b>{t.t}</b><span>{t.d}</span></div>
            <Pill tone={stats.signups >= t.n ? "done" : "soon"}>{stats.signups >= t.n ? "Unlocked" : `${t.n} sign-ups`}</Pill>
          </li>
        ))}
      </ul>
      </div>
      </div>
    </Card>
  );
}
