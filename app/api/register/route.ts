import { NextResponse } from "next/server";
import { updateJson } from "@/lib/store";
import { clientKey, rateLimit } from "@/lib/rateLimit";
import { EVENT } from "@/lib/event";

// Team registration. Stored via lib/store (swap for a DB in production).
// Passwords are never stored in plain text: we keep only a salted SHA-256 hash here;
// use a real auth provider (or bcrypt/argon2) before launch.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9 ]{10,15}$/;
const GH = /^(https?:\/\/)?(www\.)?github\.com\/[A-Za-z0-9-]+\/?$/;
const LI = /^(https?:\/\/)?([a-z]{2,3}\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/;
const ROLES = ["Developer", "Designer", "Product", "ML / Data", "Other"];

type Member = { name: string; email: string; phone: string; github: string; linkedin: string; role: string };
type Entry = { team: string; size: number; domain: string; org: string; city: string; members: Member[]; pw: string; at: string };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function hash(pw: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const buf = await crypto.subtle.digest("SHA-256", new Uint8Array([...salt, ...new TextEncoder().encode(pw)]));
  const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${hex(salt)}:${hex(new Uint8Array(buf))}`;
}

export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "register"), 5, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many requests. Try again shortly." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });

  const team = str(b.team, 40), domain = str(b.domain, 40), org = str(b.org, 120), city = str(b.city, 60);
  const size = Number(b.size);
  const password = typeof b.password === "string" ? b.password : "";
  if (team.length < 2) return bad("Enter a team name.");
  if (![2, 3, 4].includes(size)) return bad("Teams are 2–4 members.");
  if (!EVENT.domains.some((d) => d.name === domain)) return bad("Choose a domain.");
  if (!org || !city) return bad("Fill in your college/organisation and city.");
  if (password.length < 8 || password.length > 200) return bad("Password must be at least 8 characters.");
  if (!Array.isArray(b.members) || b.members.length !== size) return bad("Add details for every member.");

  const members: Member[] = [];
  for (const [i, raw] of (b.members as Record<string, unknown>[]).entries()) {
    const m = { name: str(raw?.name, 80), email: str(raw?.email, 254).toLowerCase(), phone: str(raw?.phone, 20), github: str(raw?.github, 120), linkedin: str(raw?.linkedin, 160), role: str(raw?.role, 20) };
    const who = i === 0 ? "Team leader" : `Member ${i + 1}`;
    if (!m.name) return bad(`${who}: enter a name.`);
    if (!EMAIL.test(m.email)) return bad(`${who}: enter a valid email.`);
    if (!PHONE.test(m.phone)) return bad(`${who}: enter a valid phone number.`);
    if (!GH.test(m.github)) return bad(`${who}: enter a GitHub profile link.`);
    if (!LI.test(m.linkedin)) return bad(`${who}: enter a LinkedIn profile link.`);
    if (!ROLES.includes(m.role)) return bad(`${who}: choose a role.`);
    members.push(m);
  }
  if (new Set(members.map((m) => m.email)).size !== members.length) return bad("Each member needs a different email.");

  const pw = await hash(password);
  let clash = "";
  await updateJson<Entry[]>("teams.json", [], (all) => {
    const taken = new Set(all.flatMap((t) => t.members.map((m) => m.email)));
    clash = members.find((m) => taken.has(m.email))?.email ?? "";
    if (!clash && all.some((t) => t.team.toLowerCase() === team.toLowerCase())) clash = `team:${team}`;
    if (!clash) all.push({ team, size, domain, org, city, members, pw, at: new Date().toISOString() });
  });
  if (clash.startsWith("team:")) return NextResponse.json({ ok: false, error: "That team name is taken." }, { status: 409 });
  if (clash) return NextResponse.json({ ok: false, error: `${clash} is already registered on another team.` }, { status: 409 });
  return NextResponse.json({ ok: true });
}
