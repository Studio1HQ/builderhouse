import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// Published announcements (written in the admin panel) for the dashboard inbox.
export async function GET() {
  try {
    const { rows } = await query<{ id: string; title: string; body: string; tag: string; link: string | null; created_at: string }>(
      "SELECT id, title, body, tag, link, created_at FROM announcements WHERE published ORDER BY created_at DESC LIMIT 20",
    );
    return NextResponse.json({ ok: true, items: rows }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
  } catch (e) {
    console.error("announcements read failed", e);
    return NextResponse.json({ ok: true, items: [] });
  }
}
