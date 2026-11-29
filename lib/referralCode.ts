import "server-only";
import { randomBytes } from "node:crypto";
import { query } from "@/lib/db";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I
const suffix = () => [...randomBytes(4)].map((b) => ALPHABET[b % ALPHABET.length]).join("");

/** The person's permanent referral code (e.g. SOURADEEP-7K2Q), created on first use. */
export async function referralCodeFor(email: string, name: string): Promise<string> {
  const e = email.trim().toLowerCase();
  const found = await query<{ code: string }>("SELECT code FROM referral_codes WHERE email = $1", [e]);
  if (found.rows[0]) return found.rows[0].code;
  const base = (name.split(" ")[0] || "CREW").toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 12) || "CREW";
  for (let i = 0; i < 5; i++) {
    const code = `${base}-${suffix()}`;
    const ins = await query<{ code: string }>(
      "INSERT INTO referral_codes (email, code) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING code", [e, code]);
    if (ins.rows[0]) return ins.rows[0].code;
    const again = await query<{ code: string }>("SELECT code FROM referral_codes WHERE email = $1", [e]);
    if (again.rows[0]) return again.rows[0].code; // created concurrently
  }
  throw new Error("could not allocate a referral code");
}

/** Owner email of a code, or null if the code doesn't exist. */
export async function referralOwner(code: string): Promise<string | null> {
  const { rows } = await query<{ email: string }>("SELECT email FROM referral_codes WHERE code = $1", [code.toUpperCase()]);
  return rows[0]?.email ?? null;
}
