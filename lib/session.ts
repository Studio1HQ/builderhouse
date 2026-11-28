// Signed session tokens (HMAC-SHA256 via Web Crypto — works in middleware/edge and Node).
// Token = base64url(payload).base64url(signature). Payload: { sub, exp }.
const enc = new TextEncoder();
// In production a real SESSION_SECRET is required: without it, demo sessions are refused (a public fallback would make cookies forgeable).
const SECRET = process.env.SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-only-change-me-in-production-8f3c1a9e");

const b64url = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function key() {
  return crypto.subtle.importKey("raw", enc.encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function signSession(sub: string, ttlSeconds = 60 * 60 * 24 * 7) {
  if (!SECRET) throw new Error("SESSION_SECRET is not set");
  const payload = b64url(enc.encode(JSON.stringify({ sub, exp: Math.floor(Date.now() / 1000) + ttlSeconds })));
  const sig = b64url(await crypto.subtle.sign("HMAC", await key(), enc.encode(payload)));
  return `${payload}.${sig}`;
}

export async function verifySession(token: string | undefined | null): Promise<{ sub: string } | null> {
  if (!SECRET || !token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(), fromB64url(sig), enc.encode(payload));
    if (!ok) return null;
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload))) as { sub: string; exp: number };
    if (!data.sub || data.exp < Math.floor(Date.now() / 1000)) return null;
    return { sub: data.sub };
  } catch {
    return null;
  }
}

/** Cheap, runtime-agnostic check for middleware: well-formed and not expired. Signature is verified in app/dashboard/layout.tsx. */
export function peekSession(token: string | undefined | null): boolean {
  if (!token || !token.includes(".")) return false;
  try {
    const data = JSON.parse(new TextDecoder().decode(fromB64url(token.split(".")[0]))) as { sub?: string; exp?: number };
    return !!data.sub && typeof data.exp === "number" && data.exp >= Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}
