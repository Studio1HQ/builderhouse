import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { EMAIL_RE, bad, opt, readForm, str } from "@/lib/formMirror";

// Neon copy of a waitlist sign-up. The form sends it to Studio1's website (Supabase) first, then here.
const ROLES = new Set(["student", "professional", "other"]);

export async function POST(req: Request) {
  const b = await readForm(req, "waitlist");
  if (b instanceof Response) return b;

  const email = str(b.email, 254).toLowerCase();
  const name = str(b.name, 80);
  const role = str(b.role, 20);
  if (!EMAIL_RE.test(email)) return bad("Enter a valid email address.");
  if (name.length < 2) return bad("Enter your name.");
  if (!ROLES.has(role)) return bad("Pick one.");

  try {
    await query(
      `INSERT INTO waitlist_signups (email, name, role, organisation, source, ref, contact_consent, email_updates)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (email) DO UPDATE SET
         name = EXCLUDED.name, role = EXCLUDED.role, organisation = COALESCE(EXCLUDED.organisation, waitlist_signups.organisation),
         ref = COALESCE(waitlist_signups.ref, EXCLUDED.ref), contact_consent = EXCLUDED.contact_consent, email_updates = EXCLUDED.email_updates, updated_at = now()`,
      [email, name, role, opt(b.organisation, 120), opt(b.source, 40), opt(b.ref, 40), b.contactConsent === true, b.emailUpdates === true],
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("waitlist insert failed", e);
    return bad("Couldn't save that right now.", 503);
  }
}
