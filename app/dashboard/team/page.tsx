import { PageHead } from "@/components/dash/ui";
import TeamBoard from "@/components/dash/TeamBoard";
import { currentUser } from "@/lib/currentUser";
import { teamDetailFor } from "@/lib/teams";

export default async function Team() {
  const user = await currentUser();
  const team = await teamDetailFor(user?.email);
  return (
    <div className="dp">
      <PageHead title="My team" sub="Your registered crew and progress to the finale." />
      <TeamBoard team={team} email={user?.email ?? ""} />
    </div>
  );
}
