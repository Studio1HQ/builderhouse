# Builder House 2027: production readiness & scaling plan

The demo runs on one Node process with JSON files. That's fine for development. This doc covers what is already hardened in code and what to switch on before real traffic (10k+ concurrent visitors).

## Already in the codebase

| Area | What | Where |
|------|------|-------|
| Auth | HMAC-signed, expiring session cookie (httpOnly, SameSite=Lax, Secure in prod). Forged cookies are rejected | `lib/session.ts`, `middleware.ts` |
| Access control | `/dashboard/*` gated in middleware before any page renders | `middleware.ts` |
| Brute force | Login: 8 attempts / 10 min / IP → 429 | `lib/rateLimit.ts`, `app/api/login` |
| Abuse | Newsletter 10/min/IP, referrals 20/min/IP, honeypot on forms, input validation and length caps | `app/api/*` |
| Release gating | Locked resources and briefs are never sent to the browser before their date (server-side check, no links in HTML) | `lib/releases.ts`, `RELEASE_*` env |
| Headers | HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, COOP, CSP (frame-ancestors/base-uri/form-action/object-src); `X-Powered-By` removed; no browser source maps | `next.config.ts` |
| Caching | Marketing and dashboard pages are pre-rendered static pages served from the CDN; Resources uses ISR (5 min). Dashboard HTML is `private, no-store` | Next build output |
| Read load | Referral and leaderboard reads cached 5 s in memory + `s-maxage=10, stale-while-revalidate=30` at the CDN | `app/api/referral` |
| Client load | Live widgets poll only while the tab is visible, with jitter (no thundering herd) | `lib/usePolling.ts` |
| Write safety | Serialised, atomic (temp-file + rename) writes, so concurrent requests can't corrupt data | `lib/store.ts` |
| Resilience | Error boundaries (`error.tsx`, `global-error.tsx`), 404, loading UI, preloader failsafe | `app/` |

## Before launch (infrastructure)

1. **Hosting**: deploy on Vercel (or any CDN + Node). Static pages and assets come from the edge, so the landing page scales almost for free.
2. **Database: Postgres** (Neon / Supabase / RDS) for users, teams, submissions and the newsletter. Replace `readJson`/`updateJson` in `lib/store.ts` with DB calls; API routes keep the same contracts. Use a connection pooler (PgBouncer / Neon pooling).
3. **Redis** (Upstash / ElastiCache) for:
   - rate limits shared across instances (swap the `Map` in `lib/rateLimit.ts`);
   - referral counters (`INCR`), leaderboard sorted sets (`ZINCRBY` / `ZREVRANGE`);
   - short-lived caches.
4. **Real auth**: replace the demo login with Auth.js / Clerk / Supabase Auth (email magic link + GitHub). Keep the middleware gate. Set a strong `SESSION_SECRET` if you keep the signed cookie.
5. **Events / queue**: send emails, analytics and certificate generation through a queue so user requests never wait on them.
   - Start simple: **QStash / SQS / Cloud Tasks**.
   - Move to **Kafka** (or Redpanda) when several consumers need the same event stream (e.g. leaderboard + analytics + notifications all reacting to `submission.created`).
   - Event names to standardise now: `user.registered`, `team.member_invited`, `referral.visit`, `referral.signup`, `submission.created`, `score.updated`.
6. **Leaderboard at scale**: compute from Redis sorted sets, publish snapshots every 10 s, and serve the snapshot from cache/CDN. Optionally push updates via SSE/WebSocket (Ably / Pusher / Supabase Realtime) instead of polling.
7. **File storage**: certificates, badges and stickers are generated in the browser (zero server cost). Store submission uploads in S3/R2 with signed URLs.
8. **Observability**: Sentry (errors), Vercel Analytics / OpenTelemetry (latency), uptime checks on `/` and `/api/*`.
9. **Load test** before launch with k6: 10k virtual users on `/`, 2k on `/dashboard`, 500 req/s on `/api/referral`. Targets: p95 under 300 ms, 0% 5xx.
10. **WAF / bot protection**: Vercel Firewall or Cloudflare in front (rate rules, bot fight mode) for DDoS and scraping.

## Environment variables

See `.env.example`. Never commit real values.
