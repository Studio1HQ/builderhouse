import { PageHead } from "@/components/dash/ui";
import TeamBoard from "@/components/dash/TeamBoard";
import { currentUser } from "@/lib/currentUser";

export default async function Team() {
  const user = await currentUser();
  return (
    <div className="dp">
      <PageHead eyebrow="Crew" title="My team" sub="Teams are 2–4 members. Invite your crew and track your progress to the finale." />
      <TeamBoard name={(user?.name ?? "").split(" ")[0]} email={user?.email ?? ""} />
    </div>
  );
}
