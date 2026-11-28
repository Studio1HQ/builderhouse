import { PageHead } from "@/components/dash/ui";
import SettingsForm from "@/components/dash/SettingsForm";
import { DEMO_EMAIL, DEMO_NAME } from "@/lib/demoAuth";

export default function Settings() {
  return (
    <div className="dp">
      <PageHead eyebrow="Account" title="Settings" sub="Update your details and how we reach you." />
      <SettingsForm name={DEMO_NAME} email={DEMO_EMAIL} />
    </div>
  );
}
