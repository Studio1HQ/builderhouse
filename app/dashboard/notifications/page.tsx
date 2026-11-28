import { PageHead } from "@/components/dash/ui";
import NotificationList from "@/components/dash/NotificationList";

export default function Notifications() {
  return (
    <div className="dp">
      <PageHead eyebrow="Inbox" title="Notifications" sub="Announcements from the Builder House crew." />
      <NotificationList />
    </div>
  );
}
