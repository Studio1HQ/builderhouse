import { PageHead } from "@/components/dash/ui";
import CertificatesView from "@/components/dash/CertificatesView";
import { currentUser } from "@/lib/currentUser";
import { awardsFor, isOrganiser } from "@/lib/awards";
import { DEMO_LOGIN_ENABLED } from "@/lib/demoAuth";

export const dynamic = "force-dynamic";

export default async function Certificates() {
  const user = await currentUser();
  // only awards issued to this account (database) are drawn or downloadable
  const awards = user?.email ? await awardsFor(user.email) : [];
  // organisers (and local demo sessions while developing) preview every certificate
  const preview = !!user && ((user.source === "demo" && DEMO_LOGIN_ENABLED) || await isOrganiser(user.email));
  return (
    <div className="dp">
      <PageHead title="Certificates & badges" sub="Participation, Top 30, Top 10, runner-up and Winner certificates with rank badges, issued by the organisers after each stage." />
      <CertificatesView awards={awards} preview={preview ? user!.name : null} />
    </div>
  );
}
