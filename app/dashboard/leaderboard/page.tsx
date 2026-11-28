import { PageHead } from "@/components/dash/ui";
import LiveBoard from "@/components/dash/LiveBoard";

export default function Leaderboard() {
  return (
    <div className="dp">
      <PageHead title="Leaderboard" sub="Referral standings update live. Project scores go live after Round 1 judging, and the top 30 teams advance." />
      <LiveBoard />
    </div>
  );
}
