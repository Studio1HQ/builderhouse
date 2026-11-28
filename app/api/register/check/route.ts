import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Availability check used while filling in the registration form:
// is the team name free, and is any of these emails already on another team?
// Only answers yes/no per value, never returns other teams' data.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "register-check"), 60, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many checks. Slow down a little." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let b: { team?: unknown; emails?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const team = typeof b.team === "string" ? b.team.trim().slice(0, 40) : "";
  const emails = Array.isArray(b.emails)
    ? [...new Set(b.emails.filter((e): e is string => typeof e === "string").map((e) => e.trim().toLowerCase()).filter((e) => EMAIL.test(e)))].slice(0, 4)
    : [];
  try {
    const [name, taken] = await Promise.all([
      team.length >= 2 ? query<{ n: string }>("SELECT count(*) n FROM teams WHERE lower(name) = lower($1)", [team]) : null,
      emails.length ? query<{ email: string }>("SELECT email FROM team_members WHERE email = ANY($1)", [emails]) : null,
    ]);
    return NextResponse.json(
      { ok: true, nameTaken: name ? +name.rows[0].n > 0 : false, takenEmails: taken ? taken.rows.map((r) => r.email) : [] },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("register check failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't check right now." }, { status: 503 });
  }
}
