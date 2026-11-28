import { PageHead } from "@/components/dash/ui";
import CertificatesView from "@/components/dash/CertificatesView";
import { DEMO_FULLNAME } from "@/lib/demoAuth";

export default function Certificates() {
  return (
    <div className="dp">
      <PageHead title="Certificates & badges" sub="Participation, Top 30, Top 10 and Winner certificates, plus rank badges to share. Every one carries the Builder House 2027 and Studio1 marks." />
      <CertificatesView name={DEMO_FULLNAME} />
    </div>
  );
}
