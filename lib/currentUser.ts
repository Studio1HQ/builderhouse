import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getAuth } from "@/lib/auth/server";
import { DEMO_FULLNAME, DEMO_LOGIN_ENABLED, SESSION_COOKIE } from "@/lib/demoAuth";
import { verifySession } from "@/lib/session";

export type CurrentUser = { id: string | null; email: string; name: string; source: "neon" | "demo" };

/**
 * The signed-in user: a Neon Auth session first, otherwise the signed demo-login cookie
 * (kept so the dashboard can still be previewed with the demo login).
 */
async function resolveUser(): Promise<CurrentUser | null> {
  const jar = await cookies();
  // demo preview session: decided locally, no network call
  if (DEMO_LOGIN_ENABLED) {
    const demo = await verifySession(jar.get(SESSION_COOKIE)?.value);
    if (demo) return { id: null, email: demo.sub, name: DEMO_FULLNAME, source: "demo" };
  }
  // no auth cookie at all → signed out, skip the call to Neon Auth
  if (!jar.getAll().some((c) => /neon-auth|better-auth|session_token/i.test(c.name))) return null;
  try {
    const { data } = await getAuth().getSession();
    const u = data?.user;
    if (u?.email) return { id: u.id, email: u.email.toLowerCase(), name: u.name || u.email.split("@")[0], source: "neon" };
  } catch (e) {
    // let Next.js's own "dynamic rendering" signal through; log real failures
    if ((e as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") throw e;
    console.error("neon auth getSession failed", e);
  }
  return null;
}

/**
 * The signed-in user: the demo-login cookie (when enabled) or a Neon Auth session.
 * Cached per request, so the layout and the page share one lookup.
 */
export const currentUser = cache(resolveUser);
