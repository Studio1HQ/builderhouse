import StageGlyph from "@/components/StageGlyph";
import Link from "next/link";
import Welcome from "@/components/dash/Welcome";
import AnnouncementsCard from "@/components/dash/AnnouncementsCard";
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
              <span className="dtl-ico"><StageGlyph i={t.glyph} className="dtl-glyph" /></span>
                <div><b>{t.title}</b><span>{t.detail}</span></div>
                <Pill tone={i === 0 ? "live" : "soon"}>{i === 0 ? "Next" : t.when}</Pill>
              </li>
            ))}
          </ol>
        </Card>
        <AnnouncementsCard />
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
