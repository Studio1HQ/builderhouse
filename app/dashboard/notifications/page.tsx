import { PageHead } from "@/components/dash/ui";
import NotificationList from "@/components/dash/NotificationList";

export default function Notifications() {
  return (
    <div className="dp">
      <PageHead title="Notifications" sub="Announcements and updates from the Builder House crew." />
      <NotificationList />
    </div>
  );
}
