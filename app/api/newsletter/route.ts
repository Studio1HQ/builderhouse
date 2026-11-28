import { NextResponse } from "next/server";
import { updateJson } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Newsletter / launch-list sign-ups. Stored via lib/store (swap for a DB or an
// email provider in production — this route's contract stays the same).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
type Entry = { email: string; note?: string; source?: string; at: string };

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "news"), 10, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many requests. Try again shortly." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  let body: { email?: unknown; note?: unknown; source?: unknown; company?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  if (typeof body.company === "string" && body.company.trim()) return NextResponse.json({ ok: true }); // honeypot

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 254) return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 1000) : undefined;
  const source = typeof body.source === "string" ? body.source.slice(0, 40) : "footer";

  let already = false;
  await updateJson<Entry[]>("newsletter.json", [], (all) => {
    const existing = all.find((e) => e.email === email);
    if (existing) { already = true; if (note) existing.note = note; }
    else all.push({ email, note: note || undefined, source, at: new Date().toISOString() });
  });
  return NextResponse.json({ ok: true, already });
}
