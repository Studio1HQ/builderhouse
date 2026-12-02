// Public forms (waitlist, partner applications) post to the Studio1 website's API, which saves them
// in Studio1's Supabase, emails a confirmation and shows them on the internal dashboard.
// Local dev talks to the website's own dev server; override with NEXT_PUBLIC_FORMS_API.

export const FORMS_API = (
  process.env.NEXT_PUBLIC_FORMS_API || (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://www.studio1hq.com")
).replace(/\/$/, "");

/** This event's slug on the Studio1 side. */
export const HACKATHON_SLUG = "builder-house-2027";

export const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FieldErrors = Record<string, string>;
export type PostResult = { ok: true; already: boolean } | { ok: false; error: string; fields: FieldErrors };

export async function postForm(path: string, body: Record<string, unknown>): Promise<PostResult> {
  try {
    const res = await fetch(`${FORMS_API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) return { ok: true, already: !!data.already };
    return { ok: false, error: data.error || "Something went wrong. Please try again.", fields: data.fields || {} };
  } catch {
    return { ok: false, error: "Couldn't reach our server. Check your connection and try again.", fields: {} };
  }
}

/** Referral code saved by RefTracker when someone arrived with ?ref=CODE. */
export function storedRef(): string | undefined {
  try { return localStorage.getItem("bh-ref") || undefined; } catch { return undefined; }
}

/**
 * After Studio1's website (Supabase) accepted a form, keep a copy in this project's Neon database
 * (/api/waitlist, /api/partner). Fire-and-forget: it never changes what the visitor sees.
 */
export function saveToNeon(path: "/api/waitlist" | "/api/partner", body: Record<string, unknown>): void {
  fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
}
