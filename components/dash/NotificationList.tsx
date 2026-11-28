"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/* Pixel glyphs (9×9) for notification types. */
const GLYPHS: Record<string, { map: string[]; color: string }> = {
  pass: { color: "#ff7a2f", map: [
    ".#######.",
    "#.......#",
    "#.##.##.#",
    "#.##....#",
    "#....##.#",
    "#.##....#",
    "#.......#",
    ".#######.",
  ] },
  mail: { color: "#2fbf5b", map: [
    "#########",
    "##.....##",
    "#.#...#.#",
    "#..#.#..#",
    "#...#...#",
    "#.......#",
    "#########",
  ] },
  calendar: { color: "#5bc0ff", map: [
    ".#.....#.",
    "#########",
    "#########",
    "#.......#",
    "#.#.#.#.#",
    "#.......#",
    "#.#.#...#",
    "#########",
  ] },
  done: { color: "#7be05a", map: [
    "........#",
    ".......##",
    "#.....##.",
    "##...##..",
    ".##.##...",
    "..###....",
    "...#.....",
  ] },
};
function Glyph({ name, className }: { name: string; className?: string }) {
  const g = GLYPHS[name];
  return (
    <svg className={className} viewBox={`0 0 ${g.map[0].length} ${g.map.length}`} shapeRendering="crispEdges" aria-hidden="true">
      {g.map.flatMap((row, y) => [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={g.color} /> : null)))}
    </svg>
  );
}

const ITEMS = [
  { id: "welcome", icon: "pass", tag: "Crew", t: "Welcome aboard", b: "Your crew pass is ready. Pick an avatar and a colour on your profile.", when: "Just now", href: "/dashboard/profile" },
  { id: "list", icon: "mail", tag: "Account", t: "You're on the launch list", b: "We'll email you the moment registrations open.", when: "Today", href: null },
  { id: "soon", icon: "calendar", tag: "Event", t: "Registrations opening soon", b: "Dates, venue and prizes will be announced here first.", when: "This week", href: "/dashboard/timeline" },
];
const KEY = "bh-read";
export const NOTE_IDS = ITEMS.map((i) => i.id);

/** Unread notification count, kept in sync across the inbox page and the top-bar badge. */
export function useUnreadCount() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const calc = () => { try { const r: string[] = JSON.parse(localStorage.getItem(KEY) || "[]"); setN(NOTE_IDS.filter((id) => !r.includes(id)).length); } catch { setN(NOTE_IDS.length); } };
    calc();
    window.addEventListener("bh-read-change", calc); window.addEventListener("storage", calc);
    return () => { window.removeEventListener("bh-read-change", calc); window.removeEventListener("storage", calc); };
  }, []);
  return n;
}

export default function NotificationList() {
  const [read, setRead] = useState<string[]>([]);
  const [tab, setTab] = useState<"all" | "unread">("all");
  useEffect(() => { try { setRead(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* storage unavailable */ } }, []);
  const save = (ids: string[]) => { setRead(ids); try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* storage unavailable */ } window.dispatchEvent(new Event("bh-read-change")); };
  const markRead = (id: string) => { if (!read.includes(id)) save([...read, id]); };
  const unreadCount = ITEMS.filter((i) => !read.includes(i.id)).length;
  const shown = tab === "all" ? ITEMS : ITEMS.filter((i) => !read.includes(i.id));

  return (
    <section className="inbox">
      <header className="inbox-h">
        <div className="inbox-tabs" role="tablist" aria-label="Filter">
          <button type="button" role="tab" aria-selected={tab === "all"} className={tab === "all" ? "on" : ""} onClick={() => setTab("all")}>All</button>
          <button type="button" role="tab" aria-selected={tab === "unread"} className={tab === "unread" ? "on" : ""} onClick={() => setTab("unread")}>
            Unread{unreadCount > 0 && <span className="inbox-count">{unreadCount}</span>}
          </button>
        </div>
        {unreadCount > 0 && <button type="button" className="inbox-all" onClick={() => save(ITEMS.map((i) => i.id))}>Mark all as read</button>}
      </header>

      {shown.length === 0 ? (
        <div className="inbox-empty">
          <Glyph name="done" className="inbox-empty-ico" />
          <b>You&apos;re all caught up</b>
          <span>New announcements from the crew will show up here.</span>
        </div>
      ) : (
        <ul className="inbox-list">
          {shown.map((n) => {
            const unread = !read.includes(n.id);
            const body = (
              <>
                <span className="inbox-ico" style={{ background: `${GLYPHS[n.icon].color}14`, boxShadow: `inset 0 0 0 1px ${GLYPHS[n.icon].color}40` }}>
                  <Glyph name={n.icon} className="inbox-glyph" />
                </span>
                <span className="inbox-main">
                  <span className="inbox-top">
                    <b>{n.t}</b>
                    <span className="inbox-tag">{n.tag}</span>
                  </span>
                  <span className="inbox-body">{n.b}</span>
                </span>
                <span className="inbox-when">{n.when}</span>
              </>
            );
            return (
              <li key={n.id} className={unread ? "is-unread" : ""}>
                {n.href ? (
                  <Link href={n.href} className="inbox-row" onClick={() => markRead(n.id)}>{body}</Link>
                ) : (
                  <button type="button" className="inbox-row" onClick={() => markRead(n.id)}>{body}</button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
