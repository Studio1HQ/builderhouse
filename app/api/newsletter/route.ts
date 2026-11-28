import { NextResponse, after } from "next/server";
import { sendEmail } from "@/lib/email";
import { newsletterWelcomeEmail } from "@/lib/emailTemplates";
import { query } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Newsletter / launch-list sign-ups, stored in Postgres (newsletter_signups).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "news"), 10, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many requests. Try again shortly." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  let body: { email?: unknown; note?: unknown; source?: unknown; company?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  if (typeof body.company === "string" && body.company.trim()) return NextResponse.json({ ok: true }); // honeypot

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 254) return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 1000) || null : null;
  const source = typeof body.source === "string" ? body.source.slice(0, 40) : "newsletter";

  try {
    // xmax = 0 → freshly inserted; otherwise the email already existed
    const { rows } = await query<{ inserted: boolean }>(
      `INSERT INTO newsletter_signups (email, source, note) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET note = COALESCE(EXCLUDED.note, newsletter_signups.note)
       RETURNING (xmax = 0) AS inserted`,
      [email, source, note],
    );
    if (rows[0]?.inserted) after(() => sendEmail({ to: email, ...newsletterWelcomeEmail() }).then(() => undefined));
    return NextResponse.json({ ok: true, already: !rows[0]?.inserted });
  } catch (e) {
    console.error("newsletter insert failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't save that right now. Please try again." }, { status: 503 });
  }
}
