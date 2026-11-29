import StageGlyph from "@/components/StageGlyph";
import Link from "next/link";
import Welcome from "@/components/dash/Welcome";
import { Card, Pill, Progress } from "@/components/dash/ui";
import { PixelIcon } from "@/components/Sprites";
import { EVENT, SOON } from "@/lib/event";
import { currentUser } from "@/lib/currentUser";

const QUICK = [
  { href: "/dashboard/problems", icon: "bulb", t: "Problem statements", d: "Revealed at the offline finale" },
  { href: "/dashboard/resources", icon: "folder", t: "Resources", d: "Starter kits, APIs, design kit" },
  { href: "/dashboard/submit", icon: "upload", t: "Submit project", d: "Opens with Round 1" },
  { href: "/dashboard/handbook", icon: "book", t: "Handbook", d: "Rules, judging, logistics" },
];

export default async function Overview() {
  const user = await currentUser();
  return (
    <div className="dp">
      <Welcome name={(user?.name ?? "").split(" ")[0]} />

      <div className="dgrid g4">
        <Card title="Venue" icon="pin"><b className="dbig">{SOON}</b><p className="dmuted">Offline finale location</p></Card>
        <Card title="Next milestone" icon="calendar"><b className="dbig">Registrations</b><p className="dmuted"><Pill>{SOON}</Pill></p></Card>
        <Card title="Team progress" icon="team"><b className="dbig">1 / 4</b><Progress value={0.25} label="Team members" /></Card>
        <Card title="Your rank" icon="trophy"><b className="dbig">—</b><p className="dmuted">Live after Round 1</p></Card>
      </div>

      <div className="dgrid g-main g-equal">
        <Card title="Round timeline" icon="calendar" action={<Link href="/dashboard/timeline" className="dlink">View all</Link>}>
          <ol className="dtl">
            {EVENT.timeline.map((t, i) => (
              <li key={t.title} className={i === 0 ? "now" : ""}>
                <span className="dtl-node" aria-hidden="true" />
              <span className="dtl-ico"><StageGlyph i={i} className="dtl-glyph" /></span>
                <div><b>{t.title}</b><span>{t.detail}</span></div>
                <Pill tone={i === 0 ? "live" : "soon"}>{i === 0 ? "Next" : t.when}</Pill>
              </li>
            ))}
          </ol>
        </Card>
        <Card title="Announcements" icon="bell" action={<Link href="/dashboard/notifications" className="dlink">View all</Link>}>
          <ul className="feed">
            {[
              { tag: "Event", icon: "bell", tone: "#f5b700", t: "Registrations opening soon", b: "Dates, venue and prizes will be announced here first.", when: "This week" },
              { tag: "Account", icon: "user", tone: "#7be05a", t: "You're on the launch list", b: "We'll email you the moment registrations open.", when: "Today" },
              { tag: "Crew", icon: "cert", tone: "#4ea3ff", t: "Your crew pass is ready", b: "Pick an avatar and share your pass from Profile.", when: "Just now" },
            ].map((n) => (
              <li key={n.t} className="feed2" style={{ ["--t" as string]: n.tone }}>
                <span className="feed2-ico" aria-hidden="true"><PixelIcon name={n.icon} className="feed2-px" /></span>
                <div className="feed2-body">
                  <span className="feed2-meta"><em>{n.tag}</em><time>{n.when}</time></span>
                  <b>{n.t}</b>
                  <p>{n.b}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="dgrid g4">
        {QUICK.map((q) => (
          <Link key={q.href} href={q.href} className="dquick">
            <PixelIcon name={q.icon} className="dc-ico" />
            <b>{q.t}</b>
            <span>{q.d}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
