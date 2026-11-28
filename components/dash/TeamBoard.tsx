import Link from "next/link";
import { Card, Pill, Progress } from "@/components/dash/ui";
import { AvatarTile } from "@/components/dash/UserAvatar";
import type { TeamDetail } from "@/lib/teams";
import TrackPicker from "@/components/dash/TrackPicker";

const url = (u: string) => (u.startsWith("http") ? u : `https://${u}`);

/** "My team": the crew's real registration from the database. */
export default function TeamBoard({ team, email }: { team: TeamDetail | null; email: string }) {
  if (!team) {
    return (
      <Card title="No team yet" icon="team">
        <p className="dmuted" style={{ marginTop: 0 }}>
          {email ? <>There's no registered team for <b>{email}</b>.</> : "You're not registered on a team."} Team leaders register the whole crew (2–4 members) in one go.
        </p>
        <Link href="/signup" className="btn btn-primary btn-sm" style={{ alignSelf: "flex-start" }}>Register your team</Link>
      </Card>
    );
  }
  const steps = [
    { t: `Team formed (${team.members.length} members)`, done: team.members.length >= 2 },
    { t: "Registration complete", done: true },
    { t: "Track chosen", done: !!team.domain },
    { t: "Round 1 project submitted", done: false },
    { t: "Made the cut (Top 30)", done: false },
    { t: "Finale demo", done: false },
  ];
  const done = steps.filter((s) => s.done).length;
  return (
    <div className="dgrid g-main">
      <Card title={`${team.name} · ${team.members.length}/4`} icon="team">
        <p className="dmuted" style={{ margin: "0 0 6px" }}>{team.domain ?? "Track not chosen yet"} · {team.org}, {team.city}</p>
        <ul className="members">
          {team.members.map((m, i) => (
            <li key={m.email}>
              <AvatarTile index={i} size={40} />
              <div><b>{m.name}{m.email === email ? " (you)" : ""}</b><span>{m.college ? `${m.college} · ` : ""}{m.email}</span></div>
              <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
                <a className="dlink" href={url(m.github)} target="_blank" rel="noopener noreferrer">GitHub</a>
                <a className="dlink" href={url(m.linkedin)} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                {m.leader && <span className="role">Leader</span>}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Your track" icon="bulb">
        <TrackPicker current={team.domain} leader={team.members.some((m) => m.leader && m.email === email)} />
      </Card>
      <Card title="Team progress" icon="check">
        <Progress value={done / steps.length} label="Team progress" />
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
