import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { EMAIL_RE, bad, opt, readForm, str } from "@/lib/formMirror";

// Neon copy of a partner application. The form sends it to Studio1's website (Supabase) first, then here.
const KINDS = new Set(["sponsor", "chapter_partner", "partner", "community_partner"]);

export async function POST(req: Request) {
  const b = await readForm(req, "partner");
  if (b instanceof Response) return b;

  const kind = str(b.kind, 40);
  const orgName = str(b.orgName, 120);
  const contactName = str(b.contactName, 80);
  const email = str(b.email, 254).toLowerCase();
  const message = str(b.message, 2000);
  const orgUrl = opt(b.orgUrl, 300);
  if (!KINDS.has(kind)) return bad("Pick how you'd like to partner.");
  if (orgName.length < 2 || contactName.length < 2) return bad("Enter your name and organisation.");
  if (!EMAIL_RE.test(email)) return bad("Enter a valid email address.");
  if (message.length < 20) return bad("Tell us a little more.");
  if (orgUrl && !/^https?:\/\/\S+\.\S+/i.test(orgUrl)) return bad("Start the link with https://");

  try {
    await query(
      `INSERT INTO partner_applications (kind, org_name, org_url, contact_name, email, contact_role, phone, audience, message, contact_consent, email_updates)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [kind, orgName, orgUrl, contactName, email, opt(b.contactRole, 80), opt(b.phone, 20), opt(b.audience, 120), message, b.contactConsent === true, b.emailUpdates === true],
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("partner application insert failed", e);
    return bad("Couldn't save that right now.", 503);
  }
}
