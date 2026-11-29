import { Card, PageHead } from "@/components/dash/ui";
import MyPass from "@/components/dash/MyPass";
import AvatarPicker from "@/components/dash/AvatarPicker";
import ReferralCard from "@/components/dash/ReferralCard";
import DetailsCard from "@/components/dash/DetailsCard";
import { DEMO_TEAM } from "@/lib/demoAuth";
import { currentUser } from "@/lib/currentUser";
import { findTeamFor } from "@/lib/teams";
import { referralCodeFor } from "@/lib/referralCode";

export default async function Profile() {
  // name, email and team come from the signed-in account and its team registration (Postgres)
  const user = await currentUser();
  const reg = await findTeamFor(user?.email);
  const team = reg?.team ?? (user?.source === "demo" ? DEMO_TEAM : "");
  const name = user?.name ?? "";
  // permanent and unique per person (name + random suffix), stored in the database
  const REF = user?.email ? await referralCodeFor(user.email, name).catch(() => "") : "";
  return (
    <div className="dp">
      <PageHead title="Profile" sub="Your avatar, crew pass and referral link." />
      <div className="dgrid g-main g-equal prof-top">
        <Card title="Avatar" icon="user"><AvatarPicker /></Card>
        <Card title="Your crew pass" icon="cert" className="pass-card"><MyPass name={name} team={team} refCode={REF} /></Card>
      </div>
      <DetailsCard name={name} email={user?.email ?? ""} team={team} refCode={REF} />
      <ReferralCard code={REF} />
    </div>
  );
}
