import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { currentUser } from "@/lib/currentUser";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Update the signed-in person's display name: their account (Neon Auth) and their team registration.
export async function POST(req: Request) {
  const rl = rateLimit(clientKey(req, "profile"), 10, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many changes. Try again shortly." }, { status: 429 });
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Log in first." }, { status: 401 });
  let b: { name?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const name = typeof b.name === "string" ? b.name.replace(/\s+/g, " ").trim().slice(0, 80) : "";
  if (name.length < 2) return NextResponse.json({ ok: false, error: "Enter your full name." }, { status: 400 });
  if (user.source !== "neon") return NextResponse.json({ ok: false, error: "Demo sessions can't change the name." }, { status: 403 });
  try {
    await query(`UPDATE neon_auth."user" SET name = $1, "updatedAt" = now() WHERE lower(email) = $2`, [name, user.email.toLowerCase()]);
    await query("UPDATE team_members SET name = $1 WHERE email = $2", [name, user.email.toLowerCase()]);
    return NextResponse.json({ ok: true, name });
  } catch (e) {
    console.error("name update failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't save right now. Try again." }, { status: 503 });
  }
}
