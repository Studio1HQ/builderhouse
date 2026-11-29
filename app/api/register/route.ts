import { NextResponse, after } from "next/server";
import { sendEmail } from "@/lib/email";
import { addedToTeamEmail, teamRegisteredEmail } from "@/lib/emailTemplates";
import { tx, uniqueViolation } from "@/lib/db";
import { currentUser } from "@/lib/currentUser";
import { referralOwner } from "@/lib/referralCode";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Team registration → Postgres (teams + team_members), in one transaction.
// The team leader must be signed in with Neon Auth (account created on the signup page),
// and the leader email must be that account's email. Passwords never reach this route.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ]{10,15}$/;
const GH = /^(https?:\/\/)?(www\.)?github\.com\/[A-Za-z0-9-]+\/?$/;
const LI = /^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/;

type Member = { name: string; email: string; phone: string; github: string; linkedin: string; college: string };
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "register"), 5, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many requests. Try again shortly." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  const user = await currentUser();
  if (!user || user.source !== "neon") return NextResponse.json({ ok: false, error: "Create your account first, then register the team." }, { status: 401 });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });

  const team = str(b.team, 40), city = str(b.city, 60) || "Kolkata"; // not asked on the form; defaults to the host city
  const leaderRaw = Array.isArray(b.members) ? (b.members[0] as Record<string, unknown> | undefined) : undefined;
  const org = str(b.org, 120) || str(leaderRaw?.college, 120); // team's college = the leader's
  const size = Number(b.size);
  if (team.length < 2) return bad("Enter a team name.");
  if (![2, 3, 4].includes(size)) return bad("Teams are 2–4 members.");
  if (!org) return bad("Fill in the team leader's college or organisation.");
  if (!Array.isArray(b.members) || b.members.length !== size) return bad("Add details for every member.");

  const members: Member[] = [];
  for (const [i, raw] of (b.members as Record<string, unknown>[]).entries()) {
    const m = { name: str(raw?.name, 80), email: str(raw?.email, 254).toLowerCase(), phone: str(raw?.phone, 20), github: str(raw?.github, 120), linkedin: str(raw?.linkedin, 160), college: str(raw?.college, 120) || org };
    const who = i === 0 ? "Team leader" : `Member ${i + 1}`;
    if (!m.name) return bad(`${who}: enter a name.`);
    if (!EMAIL.test(m.email)) return bad(`${who}: enter a valid email.`);
    if (!PHONE.test(m.phone)) return bad(`${who}: enter a valid phone number.`);
    if (!GH.test(m.github)) return bad(`${who}: enter a GitHub profile link.`);
    if (!LI.test(m.linkedin)) return bad(`${who}: enter a LinkedIn profile link.`);
    if (m.college.length < 2) return bad(`${who}: enter a college or organisation.`);
    members.push(m);
  }
  if (new Set(members.map((m) => m.email)).size !== members.length) return bad("Each member needs a different email.");
  if (members[0].email !== user.email) return bad("The team leader email must be the email you signed up with.");
  // referral: only a real code, and never one owned by someone on this team
  let ref: string | null = typeof b.ref === "string" ? b.ref.trim().toUpperCase().slice(0, 32) : null;
  if (ref) {
    const owner = await referralOwner(ref).catch(() => null);
    if (!owner || members.some((m) => m.email === owner)) ref = null;
  }

  try {
    const id = await tx(async (c) => {
      const { rows } = await c.query<{ id: string }>(
        "INSERT INTO teams (name, size, org, city, leader_user_id, referred_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
        [team, size, org, city, user.id, ref],
      );
      for (const [pos, m] of members.entries()) {
        await c.query(
          "INSERT INTO team_members (team_id, position, name, email, phone, github, linkedin, college) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
          [rows[0].id, pos, m.name, m.email, m.phone, m.github, m.linkedin, m.college],
        );
      }
      if (ref) {
        await c.query(
          `INSERT INTO referrals (code, visits, signups) VALUES ($1, 0, 1)
           ON CONFLICT (code) DO UPDATE SET signups = referrals.signups + 1, updated_at = now()`, [ref]);
      }
      return rows[0].id;
    });
    // confirmation emails go out after the response, so email can never block or fail a registration
    after(async () => {
      const info = { team, org, city, members };
      await sendEmail({ to: members[0].email, ...teamRegisteredEmail(info) });
      await Promise.allSettled(members.slice(1).map((m) => sendEmail({ to: m.email, ...addedToTeamEmail(info, m) })));
    });
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    const c = uniqueViolation(e);
    if (c === "teams_name_lower_key") return NextResponse.json({ ok: false, error: "That team name is taken." }, { status: 409 });
    if (c) return NextResponse.json({ ok: false, error: "One of these emails is already registered on another team." }, { status: 409 });
    console.error("team registration failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't save your team right now. Please try again." }, { status: 503 });
  }
}
