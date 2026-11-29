"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PixelLogo from "@/components/PixelLogo";
import { MailIcon, PixelIcon } from "@/components/Sprites";
import { useUnreadCount } from "@/components/dash/NotificationList";
import { authClient } from "@/lib/auth/client";
import UserAvatar from "@/components/dash/UserAvatar";
import MusicPlayer from "@/components/MusicPlayer";

const MAIN = [
  { href: "/dashboard", label: "Overview", icon: "grid" },
  { href: "/dashboard/timeline", label: "Round timeline", icon: "calendar" },
  { href: "/dashboard/problems", label: "Problem statements", icon: "bulb" },
  { href: "/dashboard/submit", label: "Submit project", icon: "upload" },
  { href: "/dashboard/team", label: "My team", icon: "team" },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: "trophy" },
];
const LIBRARY = [
  { href: "/dashboard/resources", label: "Resources", icon: "folder" },
  { href: "/dashboard/handbook", label: "Handbook", icon: "book" },
  { href: "/dashboard/certificates", label: "Certificates", icon: "cert" },
  { href: "/dashboard/stickers", label: "Sticker book", icon: "grid" },
];
// account pages live in the profile dropdown, not the sidebar
const PROFILE = [
  { href: "/dashboard/profile", label: "Profile", icon: "user" },
  { href: "/dashboard/settings", label: "Settings", icon: "gear" },
  { href: "/dashboard/notifications", label: "Notifications", icon: "bell" },
];

export default function DashShell({ name, email, children }: { name: string; email: string; children: React.ReactNode }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const unread = useUnreadCount();
  const [profileOpen, setProfileOpen] = useState(false);
  const pRef = useRef<HTMLDivElement>(null);
  const active = (href: string) => (href === "/dashboard" ? path === href : path.startsWith(href));

  useEffect(() => { setMenu(false); setProfileOpen(false); }, [path]);
  useEffect(() => {
    if (!profileOpen) return;
    const close = (e: Event) => { if (!pRef.current?.contains(e.target as Node)) setProfileOpen(false); };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [profileOpen]);

  const logout = async () => {
    await Promise.allSettled([authClient.signOut(), fetch("/api/logout", { method: "POST" })]);
    window.location.href = "/login";
  };
  const title = [...MAIN, ...LIBRARY, ...PROFILE].find((m) => active(m.href))?.label ?? "Overview";

  return (
    <div className={`ds ${menu ? "menu-open" : ""}`}>
      <aside className="ds-side" aria-label="Dashboard navigation">
        <div className="ds-brand">
          <Link href="/" aria-label="Builder House home"><PixelLogo className="ds-logo" /></Link>
        </div>

        <nav className="ds-nav">
          <span className="ds-group">Mission</span>
          {MAIN.map((m) => (
            <Link key={m.href} href={m.href} className={`ds-link ${active(m.href) ? "on" : ""}`} aria-current={active(m.href) ? "page" : undefined}>
              <PixelIcon name={m.icon} className="ds-ico" />{m.label}
            </Link>
          ))}
          <span className="ds-group">Library</span>
          {LIBRARY.map((m) => (
            <Link key={m.href} href={m.href} className={`ds-link ${active(m.href) ? "on" : ""}`} aria-current={active(m.href) ? "page" : undefined}>
              <PixelIcon name={m.icon} className="ds-ico" />{m.label}
            </Link>
          ))}
          <span className="ds-group">Help</span>
          <Link href="/dashboard/resources#support" className="ds-link ds-support">
            <PixelIcon name="discord" className="ds-ico ds-ico-discord" />Support on Discord
          </Link>
        </nav>

        <div className="ds-me" ref={pRef}>
          {profileOpen && (
            <div className="ds-me-menu" role="menu">
              <div className="ds-me-head"><UserAvatar size={40} /><span><b>{name}</b><small>{email}</small></span></div>
              {PROFILE.map((m) => (
                <Link key={m.href} href={m.href} role="menuitem"><PixelIcon name={m.icon} className="ds-ico" />{m.label}</Link>
              ))}
              <span className="ds-me-sep" />
              <button type="button" role="menuitem" onClick={logout}><PixelIcon name="logout" className="ds-ico" />Log out</button>
            </div>
          )}
          <button type="button" className="ds-me-btn" onClick={() => setProfileOpen((o) => !o)} aria-expanded={profileOpen} aria-haspopup="menu">
            <UserAvatar size={36} />
            <span className="ds-me-txt"><b>{name}</b><small>{email}</small></span>
            <svg className="ds-chev" viewBox="0 0 7 4" shapeRendering="crispEdges" aria-hidden="true"><rect x="0" y="0" width="1" height="1" fill="currentColor" /><rect x="1" y="1" width="1" height="1" fill="currentColor" /><rect x="2" y="2" width="1" height="1" fill="currentColor" /><rect x="3" y="3" width="1" height="1" fill="currentColor" /><rect x="4" y="2" width="1" height="1" fill="currentColor" /><rect x="5" y="1" width="1" height="1" fill="currentColor" /><rect x="6" y="0" width="1" height="1" fill="currentColor" /></svg>
          </button>
        </div>
      </aside>

      <div className="ds-body">
        <header className="ds-top">
          <button type="button" className="ds-burger" onClick={() => setMenu((m) => !m)} aria-label="Open menu" aria-expanded={menu}>
            <PixelIcon name="menu" className="ds-ico" />
          </button>
          <span className="ds-crumb">Dashboard <i>/</i> {title}</span>
          <div className="ds-top-right">
            <MusicPlayer />
            <Link href="/dashboard/notifications" className="ds-icon-btn" aria-label={unread ? `Inbox, ${unread} new` : "Inbox"}>
              <MailIcon className="ds-mail" outline="#9aa3b2" />{unread > 0 && <span className="ds-badge">{unread}</span>}
            </Link>
            <TopMenu name={name} email={email} items={PROFILE} onLogout={logout} />
          </div>
        </header>
        <main className="ds-main">{children}</main>
      </div>
      <button type="button" className="ds-scrim" aria-label="Close menu" onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1} />
    </div>
  );
}

function TopMenu({ name, email, items, onLogout }: { name: string; email: string; items: { href: string; label: string; icon: string }[]; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("pointerdown", close); window.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="ds-top-menu" ref={ref}>
      <button type="button" className="ds-top-me" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label="Account menu">
        <UserAvatar size={32} />
      </button>
      {open && (
        <div className="ds-me-menu top" role="menu">
          <div className="ds-me-head"><UserAvatar size={40} /><span><b>{name}</b><small>{email}</small></span></div>
          {items.map((m) => (
            <Link key={m.href} href={m.href} role="menuitem"><PixelIcon name={m.icon} className="ds-ico" />{m.label}</Link>
          ))}
          <span className="ds-me-sep" />
          <button type="button" role="menuitem" onClick={onLogout}><PixelIcon name="logout" className="ds-ico" />Log out</button>
        </div>
      )}
    </div>
  );
}
