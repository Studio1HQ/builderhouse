import { PageHead } from "@/components/dash/ui";
import CertificatesView from "@/components/dash/CertificatesView";
import { currentUser } from "@/lib/currentUser";

export default async function Certificates() {
  const user = await currentUser();
  return (
    <div className="dp">
      <PageHead title="Certificates & badges" sub="Participation, Top 30, Top 10 and Winner certificates, plus rank badges to share. Every one carries the Builder House 2027 and Studio1 marks." />
      <CertificatesView name={user?.name ?? ""} />
    </div>
  );
}
