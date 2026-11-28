import "server-only";
import { readJson } from "@/lib/store";

type Member = { name: string; email: string };
type TeamEntry = { team: string; members: Member[] };

/** The team a crew member registered with (matched by email), or null if they haven't registered one. */
export async function findTeamFor(email: string | null | undefined): Promise<{ team: string; leader: boolean } | null> {
  if (!email) return null;
  const e = email.trim().toLowerCase();
  const all = await readJson<TeamEntry[]>("teams.json", []);
  for (const t of all) {
    const i = t.members.findIndex((m) => m.email === e);
    if (i >= 0) return { team: t.team, leader: i === 0 };
  }
  return null;
}
