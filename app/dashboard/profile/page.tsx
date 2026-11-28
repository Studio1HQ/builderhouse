import { Card, PageHead } from "@/components/dash/ui";
import MyPass from "@/components/dash/MyPass";
import AvatarPicker from "@/components/dash/AvatarPicker";
import ReferralCard from "@/components/dash/ReferralCard";
import { cookies } from "next/headers";
import { DEMO_EMAIL, DEMO_FULLNAME, DEMO_NAME, DEMO_TEAM, SESSION_COOKIE } from "@/lib/demoAuth";
import { verifySession } from "@/lib/session";
import { findTeamFor } from "@/lib/teams";

const REF = DEMO_NAME.toUpperCase().replace(/[^A-Z0-9]+/g, "-");

export default async function Profile() {
  // team name comes from the team registration (matched on the signed-in email)
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  const reg = await findTeamFor(session?.sub);
  const team = reg?.team ?? DEMO_TEAM;
  return (
    <div className="dp">
      <PageHead title="Profile" sub="Your avatar, crew pass and referral link." />
      <div className="dgrid g-main">
        <div className="dstack">
          <Card title="Avatar" icon="user"><AvatarPicker /></Card>
          <ReferralCard code={REF} />
          <Card title="Details" icon="gear">
            <dl className="ddl">
              <div><dt>Name</dt><dd>{DEMO_FULLNAME}</dd></div>
              <div><dt>Email</dt><dd>{DEMO_EMAIL}</dd></div>
              <div><dt>Team</dt><dd>{team || "Not registered yet"}</dd></div>
              <div><dt>Referral code</dt><dd>{REF}</dd></div>
            </dl>
          </Card>
        </div>
        <Card title="Your crew pass" icon="cert" className="pass-card"><MyPass name={DEMO_FULLNAME} team={team} refCode={REF} /></Card>
      </div>
    </div>
  );
}
