// Sliding-window rate limiter.
// In-memory per server instance — fine for one Node process. For many instances
// (serverless / multiple containers) swap the store for Redis (e.g. Upstash) so
// limits are shared; the function signature stays the same.
type Bucket = number[];
const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (now - lastSweep > 60_000) {
    for (const [k, b] of buckets) if (!b.length || now - b[b.length - 1] > windowMs) buckets.delete(k);
    lastSweep = now;
  }
  const b = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (b.length >= limit) {
    buckets.set(key, b);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - b[0])) / 1000) };
  }
  b.push(now);
  buckets.set(key, b);
  return { ok: true, retryAfter: 0 };
}

export function clientKey(req: Request, scope: string) {
  const fwd = req.headers.get("x-forwarded-for") || "";
  const ip = fwd.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  return `${scope}:${ip}`;
}
