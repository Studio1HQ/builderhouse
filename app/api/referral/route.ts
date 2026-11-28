import { NextResponse } from "next/server";
import { readJson, updateJson } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Referral tracking. Reads are cached briefly (in memory + CDN) so thousands of
// dashboards polling the leaderboard don't hammer storage. In production, back
// this with Redis counters (INCR) and keep the same JSON contract.
const CODE = /^[A-Z0-9-]{3,24}$/;
type Row = { visits: number; signups: number; updated: string };
type All = Record<string, Row>;

let cache: { at: number; data: All } | null = null;
const TTL = 5_000;
async function load(): Promise<All> {
  if (cache && Date.now() - cache.at < TTL) return cache.data;
  const data = await readJson<All>("referrals.json", {});
  cache = { at: Date.now(), data };
  return data;
}
const cached = (body: unknown) => NextResponse.json(body, { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30" } });

export async function GET(req: Request) {
  const url = new URL(req.url);
  const all = await load();
  if (url.searchParams.get("top")) {
    const top = Object.entries(all)
      .map(([code, r]) => ({ code, ...r, score: r.signups * 10 + r.visits }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    return cached({ ok: true, top });
  }
  const code = (url.searchParams.get("code") || "").toUpperCase();
  if (!CODE.test(code)) return NextResponse.json({ ok: false, error: "Bad code" }, { status: 400 });
  const r = all[code] || { visits: 0, signups: 0, updated: "" };
  return cached({ ok: true, code, visits: r.visits, signups: r.signups });
}

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "ref"), 20, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let body: { code?: unknown; event?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const code = typeof body.code === "string" ? body.code.toUpperCase() : "";
  const event = body.event === "signup" ? "signup" : "visit";
  if (!CODE.test(code)) return NextResponse.json({ ok: false, error: "Bad code" }, { status: 400 });
  await updateJson<All>("referrals.json", {}, (all) => {
    const r = all[code] || { visits: 0, signups: 0, updated: "" };
    if (event === "signup") r.signups += 1; else r.visits += 1;
    r.updated = new Date().toISOString();
    all[code] = r;
  });
  cache = null;
  return NextResponse.json({ ok: true });
}
