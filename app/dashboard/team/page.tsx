import { PageHead } from "@/components/dash/ui";
import TeamBoard from "@/components/dash/TeamBoard";
import { DEMO_EMAIL, DEMO_NAME } from "@/lib/demoAuth";

export default function Team() {
  return (
    <div className="dp">
      <PageHead eyebrow="Crew" title="My team" sub="Teams are 2–4 members. Invite your crew and track your progress to the finale." />
      <TeamBoard name={DEMO_NAME} email={DEMO_EMAIL} />
    </div>
  );
}
