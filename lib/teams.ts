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
