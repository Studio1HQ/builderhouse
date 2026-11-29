import { Card, PageHead } from "@/components/dash/ui";
import MyPass from "@/components/dash/MyPass";
import AvatarPicker from "@/components/dash/AvatarPicker";
import ReferralCard from "@/components/dash/ReferralCard";
import { DEMO_TEAM } from "@/lib/demoAuth";
import { currentUser } from "@/lib/currentUser";
import { findTeamFor } from "@/lib/teams";

export default async function Profile() {
  // name, email and team come from the signed-in account and its team registration (Postgres)
  const user = await currentUser();
  const reg = await findTeamFor(user?.email);
  const team = reg?.team ?? (user?.source === "demo" ? DEMO_TEAM : "");
  const name = user?.name ?? "";
  const REF = (name.split(" ")[0] || "CREW").toUpperCase().replace(/[^A-Z0-9]+/g, "-");
  return (
    <div className="dp">
      <PageHead title="Profile" sub="Your avatar, crew pass and referral link." />
      <div className="dgrid g-main">
        <div className="dstack">
          <Card title="Avatar" icon="user"><AvatarPicker /></Card>
          <ReferralCard code={REF} />
        </div>
        <div className="dstack">
          <Card title="Your crew pass" icon="cert" className="pass-card"><MyPass name={name} team={team} refCode={REF} /></Card>
          <Card title="Details" icon="gear">
            <dl className="ddl">
              <div><dt>Name</dt><dd>{name}</dd></div>
              <div><dt>Email</dt><dd>{user?.email}</dd></div>
              <div><dt>Team</dt><dd>{team || "Not registered yet"}</dd></div>
              <div><dt>Referral code</dt><dd>{REF}</dd></div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
