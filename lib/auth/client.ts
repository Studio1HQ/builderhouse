"use client";

import { createAuthClient } from "@neon/auth/next";

/** Browser auth client; talks to the same-origin proxy at /api/auth. */
export const authClient = createAuthClient();

/** Runs an auth call and always returns { data, error }: the client may throw (e.g. 401) instead of returning an error. */
export async function safeAuth<T>(fn: () => Promise<{ data: T | null; error: { message?: string; code?: string } | null }>) {
  try {
    const r = await fn();
    return { data: r.data, error: r.error ? { message: r.error.message, code: r.error.code } : null };
  } catch (e) {
    const err = e as { message?: string; code?: string; body?: { message?: string; code?: string } };
    return { data: null, error: { message: err.body?.message || err.message || "Request failed", code: err.body?.code || err.code } };
  }
}
