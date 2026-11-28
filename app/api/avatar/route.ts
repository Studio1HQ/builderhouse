import { NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { query } from "@/lib/db";
import { currentUser } from "@/lib/currentUser";
import { uploads } from "@/lib/storage";
import { clientKey, rateLimit } from "@/lib/rateLimit";

// Profile photo: the image lives in Neon Object Storage (bucket `uploads`),
// its object key in Postgres (profiles.avatar_key). Reads return a short-lived presigned URL.
const MAX = 2 * 1024 * 1024;
const folder = (email: string) => createHash("sha256").update(email).digest("hex").slice(0, 24);

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const { rows } = await query<{ avatar_key: string | null }>("SELECT avatar_key FROM profiles WHERE email = $1", [user.email]);
    const key = rows[0]?.avatar_key;
    if (!key) return NextResponse.json({ ok: true, url: null });
    const url = await uploads().url(key, { expiresIn: 3600 });
    return NextResponse.json({ ok: true, url, key }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (e) {
    console.error("avatar read failed", e);
    return NextResponse.json({ ok: false, error: "Unavailable" }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Sign in first." }, { status: 401 });
  const rl = rateLimit(clientKey(req, "avatar"), 10, 60_000);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many uploads. Try again shortly." }, { status: 429 });

  let body: { image?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 }); }
  const m = typeof body.image === "string" ? /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(body.image) : null;
  if (!m) return NextResponse.json({ ok: false, error: "Send a PNG, JPEG or WebP image." }, { status: 400 });
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > MAX) return NextResponse.json({ ok: false, error: "Image must be under 2 MB." }, { status: 413 });

  // new key per upload (cache-safe); the old object is removed after the row points at the new one
  const ext = m[1] === "jpeg" ? "jpg" : m[1];
  const key = `avatars/${folder(user.email)}/${randomUUID()}.${ext}`;
  try {
    await uploads().upload(key, bytes, { contentType: `image/${m[1]}` });
    const { rows } = await query<{ old: string | null }>(
      `WITH prev AS (SELECT avatar_key FROM profiles WHERE email = $1)
       INSERT INTO profiles (email, avatar_key) VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET avatar_key = EXCLUDED.avatar_key, updated_at = now()
       RETURNING (SELECT avatar_key FROM prev) AS old`,
      [user.email, key],
    );
    const old = rows[0]?.old;
    if (old && old !== key) uploads().delete(old).catch(() => {});
    return NextResponse.json({ ok: true, key });
  } catch (e) {
    console.error("avatar upload failed", e);
    return NextResponse.json({ ok: false, error: "Couldn't save your photo right now." }, { status: 503 });
  }
}

export async function DELETE() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const { rows } = await query<{ avatar_key: string | null }>("SELECT avatar_key FROM profiles WHERE email = $1", [user.email]);
    await query("UPDATE profiles SET avatar_key = NULL, updated_at = now() WHERE email = $1", [user.email]);
    const old = rows[0]?.avatar_key;
    if (old) await uploads().delete(old).catch(() => {});
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("avatar delete failed", e);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
