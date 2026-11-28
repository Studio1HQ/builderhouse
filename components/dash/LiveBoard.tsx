"use client";

import { useState } from "react";
import { usePolling } from "@/lib/usePolling";
import { Card, Pill } from "@/components/dash/ui";

type Row = { code: string; visits: number; signups: number; score: number };

/** Live leaderboards: project standings (after Round 1) + referral leaderboard (live now). */
export default function LiveBoard() {
  const [tab, setTab] = useState<"projects" | "referrals">("referrals");
  const [rows, setRows] = useState<Row[]>([]);
  const [synced, setSynced] = useState<string>("");

  usePolling(() => {
    fetch("/api/referral?top=1").then((r) => r.json()).then((d) => {
      if (d.ok) setRows(d.top);
      setSynced(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    }).catch(() => {});
  }, 10000);

  return (
    <Card>
      <div className="lb-bar">
        <div className="lb-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "referrals"} className={tab === "referrals" ? "on" : ""} onClick={() => setTab("referrals")}>Referrals</button>
          <button type="button" role="tab" aria-selected={tab === "projects"} className={tab === "projects" ? "on" : ""} onClick={() => setTab("projects")}>Projects</button>
        </div>
        <span className="lb-live"><i aria-hidden="true" />Live · synced {synced || "…"}</span>
      </div>

      {tab === "referrals" ? (
        <div className="dtable" role="table" aria-label="Referral leaderboard">
          <div className="dtr dth" role="row"><span role="columnheader">Rank</span><span role="columnheader">Builder</span><span role="columnheader">Visits</span><span role="columnheader">Sign-ups</span></div>
          {rows.length === 0 && <div className="lb-empty">No referrals yet. Share your link from Profile to get on the board.</div>}
          {rows.map((r, i) => (
            <div key={r.code} className={`dtr ${i < 3 ? "top" : ""}`} role="row">
              <span role="cell" className="rank">{String(i + 1).padStart(2, "0")}</span>
              <span role="cell" className="lb-name">{r.code.replace(/-/g, " ")}</span>
              <span role="cell">{r.visits}</span>
              <span role="cell"><b>{r.signups}</b></span>
            </div>
          ))}
        </div>
      ) : (
        <div className="dtable" role="table" aria-label="Project leaderboard">
          <div className="dtr dth" role="row"><span role="columnheader">Rank</span><span role="columnheader">Team</span><span role="columnheader">Domain</span><span role="columnheader">Score</span></div>
          <div className="lb-empty"><Pill tone="lock">Live after Round 1</Pill> Project scores appear here as judging happens.</div>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={`dtr ${i < 3 ? "top" : ""}`} role="row">
              <span role="cell" className="rank">{String(i + 1).padStart(2, "0")}</span>
              <span role="cell"><i className="bar w1" /></span>
              <span role="cell"><i className="bar w2" /></span>
              <span role="cell"><i className="bar w3" /></span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
