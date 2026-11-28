import "server-only";
import { query } from "@/lib/db";

export type Submission = {
  track: string; title: string; tagline: string; description: string;
  repo_url: string; demo_url: string | null; video_url: string | null; deck_url: string | null; docs_url: string | null;
  submitted_by: string; updated_at: string;
};

/** The user's team, whether they lead it, and its submission (if any). */
export async function submissionFor(email: string | null | undefined): Promise<{ teamId: string; team: string; leader: boolean; submission: Submission | null } | null> {
  if (!email) return null;
  try {
    const { rows } = await query<{ team_id: string; team: string; position: number } & Partial<Submission>>(`
      SELECT m.team_id::text, t.name AS team, m.position,
             s.track, s.title, s.tagline, s.description, s.repo_url, s.demo_url, s.video_url, s.deck_url, s.docs_url, s.submitted_by, s.updated_at::text AS updated_at
      FROM team_members m JOIN teams t ON t.id = m.team_id LEFT JOIN submissions s ON s.team_id = m.team_id
      WHERE m.email = $1`, [email.toLowerCase()]);
    const r = rows[0];
    if (!r) return null;
    const submission = r.track ? {
      track: r.track, title: r.title!, tagline: r.tagline!, description: r.description!, repo_url: r.repo_url!,
      demo_url: r.demo_url ?? null, video_url: r.video_url ?? null, deck_url: r.deck_url ?? null, docs_url: r.docs_url ?? null,
      submitted_by: r.submitted_by!, updated_at: r.updated_at!,
    } : null;
    return { teamId: r.team_id, team: r.team, leader: r.position === 0, submission };
  } catch (e) {
    console.error("submission lookup failed", e);
    return null;
  }
}
