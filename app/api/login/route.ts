import { NextResponse } from "next/server";
import { DEMO_EMAIL, DEMO_PASSWORD, SESSION_COOKIE } from "@/lib/demoAuth";
import { signSession } from "@/lib/session";
import { clientKey, rateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  // brute-force protection: 8 attempts per 10 minutes per IP
  const rl = rateLimit(clientKey(req, "login"), 8, 10 * 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: `Too many attempts. Try again in ${rl.retryAfter}s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  let body: { email?: unknown; password?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
    return NextResponse.json({ ok: false, error: "Wrong email or password." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await signSession(email), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
