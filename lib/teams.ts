import "server-only";
import { query } from "@/lib/db";

/** The team a crew member registered with (matched by email), or null if they haven't registered one. */
export async function findTeamFor(email: string | null | undefined): Promise<{ team: string; leader: boolean } | null> {
  if (!email) return null;
  try {
    const { rows } = await query<{ name: string; position: number }>(
      "SELECT t.name, m.position FROM team_members m JOIN teams t ON t.id = m.team_id WHERE m.email = $1",
      [email.trim().toLowerCase()],
    );
    return rows[0] ? { team: rows[0].name, leader: rows[0].position === 0 } : null;
  } catch (e) {
    console.error("team lookup failed", e);
    return null;
  }
}

export type TeamDetail = {
  name: string; domain: string | null; org: string; city: string; size: number; createdAt: string;
  members: { name: string; email: string; role: string | null; github: string; linkedin: string; college: string | null; leader: boolean }[];
};

/** Full team (with members) for a crew member's email, or null. */
export async function teamDetailFor(email: string | null | undefined): Promise<TeamDetail | null> {
  if (!email) return null;
  try {
    const { rows } = await query<{ name: string; domain: string | null; org: string; city: string; size: number; created_at: string; members: TeamDetail["members"] }>(`
      SELECT t.name, t.domain, t.org, t.city, t.size, t.created_at,
             json_agg(json_build_object('name', m.name, 'email', m.email, 'role', m.role, 'github', m.github, 'linkedin', m.linkedin, 'college', m.college, 'leader', m.position = 0) ORDER BY m.position) AS members
      FROM teams t JOIN team_members m ON m.team_id = t.id
      WHERE t.id = (SELECT team_id FROM team_members WHERE email = $1)
      GROUP BY t.id`, [email.trim().toLowerCase()]);
    const r = rows[0];
    return r ? { name: r.name, domain: r.domain, org: r.org, city: r.city, size: r.size, createdAt: r.created_at, members: r.members } : null;
  } catch (e) {
    console.error("team detail failed", e);
    return null;
  }
}
