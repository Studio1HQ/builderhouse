import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

/**
 * Neon Managed Better Auth (users and sessions live in the `neon_auth` schema).
 * Created on first use, not at import: `next build` loads every route to collect page data,
 * and the build environment may not have the runtime secrets.
 */
type NeonAuth = ReturnType<typeof createNeonAuth>;
let instance: NeonAuth | null = null;

export function getAuth(): NeonAuth {
  if (!instance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl || !secret) throw new Error("Neon Auth is not configured: set NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET.");
    instance = createNeonAuth({ baseUrl, cookies: { secret } });
  }
  return instance;
}
