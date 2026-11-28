"use client";

import { useEffect, useState } from "react";
import { Card, Pill, Progress } from "@/components/dash/ui";
import UserAvatar, { AvatarTile } from "@/components/dash/UserAvatar";

type Invite = { email: string };
const KEY = "bh-team-invites";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function TeamBoard({ name, email }: { name: string; email: string }) {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => { try { setInvites(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* storage unavailable */ } }, []);
  const save = (list: Invite[]) => { setInvites(list); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage unavailable */ } };

  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const v = draft.trim().toLowerCase();
    if (!EMAIL.test(v)) return setErr("Enter a valid email.");
    if (v === email || invites.some((i) => i.email === v)) return setErr("Already in your crew.");
    if (invites.length >= 3) return setErr("Teams are capped at 4 members.");
    save([...invites, { email: v }]);
    setDraft("");
    setErr("");
  };

  const members = 1 + invites.length;
  const steps = [
    { t: "Team formed (2+ members)", done: members >= 2 },
    { t: "Registration complete", done: false },
    { t: "Round 1 project submitted", done: false },
    { t: "Made the cut (Top 30)", done: false },
    { t: "Finale demo", done: false },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="dgrid g-main">
      <Card title={`Members · ${members}/4`} icon="team">
        <ul className="members">
          <li>
            <UserAvatar size={40} />
            <div><b>{name}</b><span>{email}</span></div>
            <span className="role">Captain</span>
          </li>
          {invites.map((m, i) => (
            <li key={m.email}>
              <AvatarTile index={i + 1} size={40} />
              <div><b>Invited</b><span>{m.email}</span></div>
              <a className="dlink" href={`mailto:${m.email}?subject=${encodeURIComponent("Join my team at Builder House 2027")}&body=${encodeURIComponent(`Hey! I'm putting together a team for Builder House 2027, a hackathon by Studio1. Join my crew: ${typeof window !== "undefined" ? window.location.origin : ""}/signup`)}`}>Email invite</a>
              <button type="button" className="dlink dlink-muted" onClick={() => save(invites.filter((x) => x.email !== m.email))}>Remove</button>
            </li>
          ))}
          {Array.from({ length: 3 - invites.length }).map((_, i) => (
            <li key={`e${i}`} className="slot"><span className="slot-av" aria-hidden="true">+</span><div><b>Open seat</b><span>Invite a teammate</span></div></li>
          ))}
        </ul>
        <form className="invite" onSubmit={invite} noValidate>
          <input className="field" type="email" placeholder="teammate@domain.com" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Teammate email" />
          <button className="btn btn-primary" type="submit">Invite</button>
        </form>
        {err && <p className="news-msg error" role="alert">{err}</p>}
      </Card>

      <Card title="Team progress" icon="check">
        <Progress value={doneCount / steps.length} label="Team progress" />
        <ol className="checklist">
          {steps.map((s) => (
            <li key={s.t} className={s.done ? "done" : ""}>
              <span className="cbox" aria-hidden="true" />{s.t}
              {s.done ? <Pill tone="done">Done</Pill> : null}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
