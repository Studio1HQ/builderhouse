import "server-only";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth/server";
import { DEMO_FULLNAME, DEMO_LOGIN_ENABLED, SESSION_COOKIE } from "@/lib/demoAuth";
import { verifySession } from "@/lib/session";

export type CurrentUser = { id: string | null; email: string; name: string; source: "neon" | "demo" };

/**
 * The signed-in user: a Neon Auth session first, otherwise the signed demo-login cookie
 * (kept so the dashboard can still be previewed with the demo login).
 */
export async function currentUser(): Promise<CurrentUser | null> {
  try {
    const { data } = await auth.getSession();
    const u = data?.user;
    if (u?.email) return { id: u.id, email: u.email.toLowerCase(), name: u.name || u.email.split("@")[0], source: "neon" };
  } catch (e) {
    // let Next.js's own "dynamic rendering" signal through; log real failures
    if ((e as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") throw e;
    console.error("neon auth getSession failed", e);
  }
  if (!DEMO_LOGIN_ENABLED) return null;
  const demo = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (demo) return { id: null, email: demo.sub, name: DEMO_FULLNAME, source: "demo" };
  return null;
}
