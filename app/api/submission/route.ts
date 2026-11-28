import { NextResponse } from "next/server";
import { query, tx } from "@/lib/db";
import { currentUser } from "@/lib/currentUser";
import { clientKey, rateLimit } from "@/lib/rateLimit";
import { isReleased } from "@/lib/releases";
import { EVENT } from "@/lib/event";

// Project submission (one per team). Opens with RELEASE_SUBMISSIONS; only the team leader submits,
// and can edit until submissions close. The track is chosen here and also saved on the team.
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const URL_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
const optUrl = (v: unknown) => { const s = str(v, 300); return s ? s : null; };

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "submission"), 10, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many attempts. Try again shortly." }, { status: 429 });
  if (!isReleased("submissions")) return NextResponse.json({ ok: false, error: "Submissions aren't open yet." }, { status: 403 });
  if (process.env.SUBMISSIONS_CLOSE && Date.now() > Date.parse(process.env.SUBMISSIONS_CLOSE)) {
    return NextResponse.json({ ok: false, error: "Submissions are closed." }, { status: 403 });
  }
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Log in first." }, { status: 401 });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });
  const track = str(b.track, 40), title = str(b.title, 80), tagline = str(b.tagline, 140), description = str(b.description, 4000), repo = str(b.repo_url, 300);
  const links = { demo: optUrl(b.demo_url), video: optUrl(b.video_url), deck: optUrl(b.deck_url), docs: optUrl(b.docs_url) };
  if (!EVENT.domains.some((d) => d.name === track)) return bad("Choose your track.");
  if (title.length < 2) return bad("Enter your project name.");
  if (tagline.length < 10) return bad("Describe the idea in one line (at least 10 characters).");
  if (description.length < 40) return bad("Tell us what you built (at least 40 characters).");
  if (!URL_RE.test(repo)) return bad("Enter your repository link (https://…).");
  for (const [k, v] of Object.entries(links)) if (v && !URL_RE.test(v)) return bad(`The ${k} link must start with https://`);

  try {
    const lead = await query<{ team_id: string }>("SELECT team_id::text FROM team_members WHERE email = $1 AND position = 0", [user.email.toLowerCase()]);
    if (!lead.rows[0]) return NextResponse.json({ ok: false, error: "Only the team leader can submit the project." }, { status: 403 });
    const teamId = lead.rows[0].team_id;
    await tx(async (c) => {
      await c.query(`
        INSERT INTO submissions (team_id, track, title, tagline, description, repo_url, demo_url, video_url, deck_url, docs_url, submitted_by)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (team_id) DO UPDATE SET track = EXCLUDED.track, title = EXCLUDED.title, tagline = EXCLUDED.tagline, description = EXCLUDED.description,
          repo_url = EXCLUDED.repo_url, demo_url = EXCLUDED.demo_url, video_url = EXCLUDED.video_url, deck_url = EXCLUDED.deck_url, docs_url = EXCLUDED.docs_url,
          submitted_by = EXCLUDED.submitted_by, updated_at = now()`,
        [teamId, track, title, tagline, description, repo, links.demo, links.video, links.deck, links.docs, user.email.toLowerCase()]);
      await c.query("UPDATE teams SET domain = $1 WHERE id = $2", [track, teamId]);
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("submission failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't save right now. Please try again." }, { status: 503 });
  }
}
