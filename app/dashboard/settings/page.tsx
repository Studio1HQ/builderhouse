import { PageHead } from "@/components/dash/ui";
import SettingsForm from "@/components/dash/SettingsForm";
import { currentUser } from "@/lib/currentUser";

export default async function Settings() {
  const user = await currentUser();
  return (
    <div className="dp">
      <PageHead eyebrow="Account" title="Settings" sub="Update your details and how we reach you." />
      <SettingsForm name={(user?.name ?? "").split(" ")[0]} email={user?.email ?? ""} />
    </div>
  );
}
