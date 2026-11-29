import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Referral tracking in Postgres (referrals). Reads are cached briefly at the CDN
// so many dashboards polling the leaderboard don't hit the database every time.
const CODE = /^[A-Z0-9-]{3,24}$/;
const cached = (body: unknown) => NextResponse.json(body, { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" } });
const fail = () => NextResponse.json({ ok: false, error: "Unavailable" }, { status: 503 });

export async function GET(req: Request) {
  const url = new URL(req.url);
  try {
    if (url.searchParams.get("top")) {
      const { rows } = await query<{ code: string; visits: number; signups: number; updated: string }>(
        `SELECT code, visits, signups, updated_at AS updated FROM referrals
         ORDER BY signups * 10 + visits DESC, updated_at ASC LIMIT 10`,
      );
      return cached({ ok: true, top: rows.map((r) => ({ ...r, score: r.signups * 10 + r.visits })) });
    }
    const code = (url.searchParams.get("code") || "").toUpperCase();
    if (!CODE.test(code)) return NextResponse.json({ ok: false, error: "Bad code" }, { status: 400 });
    const { rows } = await query<{ visits: number; signups: number }>("SELECT visits, signups FROM referrals WHERE code = $1", [code]);
    return cached({ ok: true, code, visits: rows[0]?.visits ?? 0, signups: rows[0]?.signups ?? 0 });
  } catch (e) {
    console.error("referral read failed", e);
    return fail();
  }
}

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "ref"), 20, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let body: { code?: unknown; event?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const code = typeof body.code === "string" ? body.code.toUpperCase() : "";
  // sign-ups are counted by the registration itself; this endpoint records link visits only
  if (body.event === "signup") return NextResponse.json({ ok: true });
  if (!CODE.test(code)) return NextResponse.json({ ok: false, error: "Bad code" }, { status: 400 });
  try {
    const known = await query("SELECT 1 FROM referral_codes WHERE code = $1", [code]);
    if (!known.rows[0]) return NextResponse.json({ ok: false, error: "Unknown code" }, { status: 404 });
    await query(
      `INSERT INTO referrals (code, visits, signups) VALUES ($1, 1, 0)
       ON CONFLICT (code) DO UPDATE SET visits = referrals.visits + 1, updated_at = now()`,
      [code],
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("referral write failed", e);
    return fail();
  }
}
