"use client";

import Link from "next/link";
import { useState } from "react";
import { PixelIcon } from "@/components/Sprites";
import { useNotes } from "@/components/dash/NotificationList";
import { DISCORD_URL } from "@/lib/site";

const TONE: Record<string, string> = { Event: "#f5b700", Account: "#7be05a", Crew: "#4ea3ff" };
const ICON: Record<string, string> = { Event: "bell", Account: "user", Crew: "cert" };
const PER_PAGE = 3;

/** Overview card: latest announcements, 3 at a time with a pager; each row opens its link. */
export default function AnnouncementsCard() {
  // real announcements (published from the admin panel) first; the built-in welcome notes only when there are none
  const all = useNotes();
  const real = all.filter((n) => n.id.startsWith("a-"));
  const notes = real.length ? real : all;
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(notes.length / PER_PAGE));
  const p = Math.min(page, pages - 1);
  const shown = notes.slice(p * PER_PAGE, p * PER_PAGE + PER_PAGE);

  return (
    <section className="dc ann-card">
      <header className="dc-h">
        <span className="dc-t"><PixelIcon name="bell" className="dc-ico" />Announcements</span>
        <Link href="/dashboard/notifications" className="dlink">View all</Link>
      </header>
      {notes.length === 0 ? <p className="dmuted" style={{ margin: 0 }}>Nothing yet. Announcements from the organisers appear here.</p> : (
        <ul className="ann-list">
          {shown.map((n) => {
            const tone = TONE[n.tag] ?? "#a1a1aa";
            const body = (
              <>
                <span className="ann-ico" aria-hidden="true"><PixelIcon name={ICON[n.tag] ?? "bell"} className="ann-px" /></span>
                <span className="ann-tx">
                  <span className="ann-meta"><em>{n.tag}</em><i aria-hidden="true">·</i><time>{n.when}</time></span>
                  <b className="ann-t">{n.t}</b>
                  <span className="ann-b">{n.b}</span>
                </span>
              </>
            );
            const href = n.href ?? "/dashboard/notifications";
            const external = href.startsWith("http");
            return (
              <li key={n.id} style={{ ["--t" as string]: tone }}>
                {external
                  ? <a href={href} target="_blank" rel="noopener noreferrer" className="ann-row">{body}</a>
                  : <Link href={href} className="ann-row">{body}</Link>}
              </li>
            );
          })}
        </ul>
      )}
      {pages > 1 && (
        <nav className="ann-pager" aria-label="Announcement pages">
          <button type="button" onClick={() => setPage(p - 1)} disabled={p === 0} >Newer</button>
          <span>{p + 1} / {pages}</span>
          <button type="button" onClick={() => setPage(p + 1)} disabled={p >= pages - 1} >Older</button>
        </nav>
      )}
      <a className="ann-help" href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
        <span className="ann-help-ico" aria-hidden="true"><PixelIcon name="discord" className="ann-help-px" /></span>
        <span className="ann-help-tx"><b>Need help?</b><span>Open a ticket on our Discord.</span></span>
        <span className="ann-help-btn">Get help</span>
      </a>
    </section>
  );
}
