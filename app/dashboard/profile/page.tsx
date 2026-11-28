import { Card, PageHead } from "@/components/dash/ui";
import MyPass from "@/components/dash/MyPass";
import AvatarPicker from "@/components/dash/AvatarPicker";
import ReferralCard from "@/components/dash/ReferralCard";
import { DEMO_EMAIL, DEMO_FULLNAME, DEMO_ROLE, DEMO_TEAM, DEMO_NAME } from "@/lib/demoAuth";

const REF = DEMO_NAME.toUpperCase().replace(/[^A-Z0-9]+/g, "-");

export default function Profile() {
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
              <div><dt>Crew ID</dt><dd>#0001</dd></div>
              <div><dt>Referral code</dt><dd>{REF}</dd></div>
            </dl>
          </Card>
        </div>
        <Card title="Your crew pass" icon="cert" className="pass-card"><MyPass name={DEMO_FULLNAME} team={DEMO_TEAM} role={DEMO_ROLE} refCode={REF} /></Card>
      </div>
    </div>
  );
}
