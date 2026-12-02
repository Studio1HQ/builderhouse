import "server-only";
import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rateLimit";

/** Shared checks for the Neon copies of the public forms (/api/waitlist, /api/partner). */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const opt = (v: unknown, max: number) => str(v, max) || null;

export const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** Rate limit + JSON body + honeypot. Returns the body, or a response to send back. */
export async function readForm(req: Request, key: string): Promise<Record<string, unknown> | Response> {
  const rl = rateLimit(clientKey(req, key), 10, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return bad("Invalid request."); }
  if (!body || typeof body !== "object") return bad("Invalid request.");
  if (str(body.website, 200)) return NextResponse.json({ ok: true }); // honeypot: pretend it worked
  return body;
}
