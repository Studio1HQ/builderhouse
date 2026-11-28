import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { currentUser } from "@/lib/currentUser";
import { clientKey, rateLimit } from "@/lib/rateLimit";
import { EVENT } from "@/lib/event";

// The team leader picks (or changes) the team's track from the dashboard.
export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "track"), 20, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many changes. Try again shortly." }, { status: 429 });
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Log in first." }, { status: 401 });
  let b: { domain?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const domain = typeof b.domain === "string" ? b.domain : "";
  if (!EVENT.domains.some((d) => d.name === domain)) return NextResponse.json({ ok: false, error: "Choose one of the tracks." }, { status: 400 });
  try {
    const { rows } = await query<{ name: string }>(
      `UPDATE teams SET domain = $1
       WHERE id = (SELECT team_id FROM team_members WHERE email = $2 AND position = 0)
       RETURNING name`, [domain, user.email.toLowerCase()]);
    if (!rows[0]) return NextResponse.json({ ok: false, error: "Only the team leader can choose the track." }, { status: 403 });
    return NextResponse.json({ ok: true, domain });
  } catch (e) {
    console.error("track update failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't save right now. Try again." }, { status: 503 });
  }
}
