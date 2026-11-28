"use client";

import { useEffect, useState } from "react";
import { PixelIcon } from "@/components/Sprites";

const ITEMS = [
  { id: "welcome", icon: "user", t: "Welcome aboard", b: "Your crew pass is ready. Pick an avatar on your profile.", when: "Just now" },
  { id: "list", icon: "check", t: "You're on the launch list", b: "We'll email you the moment registrations open.", when: "Today" },
  { id: "soon", icon: "calendar", t: "Registrations opening soon", b: "Dates, venue and prizes will be announced here first.", when: "This week" },
];
const KEY = "bh-read";

export default function NotificationList() {
  const [read, setRead] = useState<string[]>([]);
  useEffect(() => { try { setRead(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* storage unavailable */ } }, []);
  const mark = (ids: string[]) => { setRead(ids); try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch { /* storage unavailable */ } };

  return (
    <section className="dc">
      <header className="dc-h">
        <span className="dc-t"><PixelIcon name="bell" className="dc-ico" />{ITEMS.length - read.length} unread</span>
        <button type="button" className="dlink" onClick={() => mark(ITEMS.map((i) => i.id))}>Mark all as read</button>
      </header>
      <ul className="notes">
        {ITEMS.map((n) => {
          const unread = !read.includes(n.id);
          return (
            <li key={n.id} className={unread ? "unread" : ""}>
              <span className="note-ico"><PixelIcon name={n.icon} className="dc-ico" /></span>
              <div><b>{n.t}</b><p>{n.b}</p></div>
              <span className="note-when">{n.when}</span>
              {unread && <button type="button" className="dlink" onClick={() => mark([...read, n.id])}>Mark read</button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
