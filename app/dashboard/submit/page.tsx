import { Card, PageHead, Pill } from "@/components/dash/ui";
import SubmitForm from "@/components/dash/SubmitForm";
import { currentUser } from "@/lib/currentUser";
import { isReleased, releaseLabel } from "@/lib/releases";
import { submissionFor } from "@/lib/submissions";
import { TRACKS } from "@/lib/tracks";

export const dynamic = "force-dynamic";

export default async function Submit() {
  const user = await currentUser();
  const mine = await submissionFor(user?.email);
  const open = isReleased("submissions");
  const s = mine?.submission ?? null;
  return (
    <div className="dp">
      <PageHead eyebrow="Hackathon day" title="Submit project" sub="Once problem statements are out, tell us what you're building, pick its track and share your links.">
        {s ? <Pill tone="done">Submitted</Pill> : open ? <Pill tone="live">Open</Pill> : <Pill tone="lock">{releaseLabel("submissions") === "Coming soon" ? "Opens soon" : `Opens ${releaseLabel("submissions")}`}</Pill>}
      </PageHead>
      <Card>
        <SubmitForm
          tracks={TRACKS.map(({ name, icon }) => ({ name, icon }))}
          initial={s ? { track: s.track, title: s.title, tagline: s.tagline, description: s.description, repo_url: s.repo_url, demo_url: s.demo_url ?? "", video_url: s.video_url ?? "", deck_url: s.deck_url ?? "", docs_url: s.docs_url ?? "" } : null}
          open={open} leader={!!mine?.leader} team={mine?.team ?? null} updatedAt={s?.updated_at ?? null} />
      </Card>
    </div>
  );
}
