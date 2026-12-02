# Deploying Builder House 2027

This guide takes the project from your laptop to the internet: the participant site, the admin panel, the database, logins, file storage and email, all on the **studio1hq.com** domain.

Work through it top to bottom the first time. Every step says what to do and how to check it worked.

---

## 1. How the pieces fit together

```
                       studio1hq.com (your DNS)
                                │
     ┌──────────────────────────┼───────────────────────────┐
     │                          │                           │
builderhouse.studio1hq.com   admin.builderhouse...      mail.studio1hq.com
  Participant site (Vercel)  Admin panel (Vercel)       Email sending (Resend)
     │                          │
     └────────────┬─────────────┘
                  │  both use the same:
        Neon project (Singapore, ap-southeast-1)
          • Postgres database  (teams, newsletter, referrals, announcements, admins, audit log)
          • Neon Auth          (accounts, passwords, sessions)
          • Object Storage     (profile photos, bucket "uploads")
```

| Repository | What it is |
| --- | --- |
| `Studio1HQ/Hackathon` | Participant site: landing page, signup, login, crew dashboard |
| `Studio1HQ/hackathon-admin` | Organiser console: teams, participants, announcements, exports, settings |

Suggested addresses (change them if you like; just use the same ones everywhere below):

| Address | Used for |
| --- | --- |
| `https://builderhouse.studio1hq.com` | Participant site |
| `https://admin.builderhouse.studio1hq.com` | Admin panel |
| `hello@mail.studio1hq.com` | Sender address for all emails |

---

## 2. Accounts you need

| Service | Why | Cost to start |
| --- | --- | --- |
| **GitHub** (Studio1HQ org) | Holds both repositories | Free |
| **Neon** | Database, logins, file storage. Already set up for this project | Free plan works to start |
| **Vercel** | Hosts both websites | Free (Hobby) for testing; **Pro** ($20/month) for a commercial event |
| **Resend** | Sends the emails | Free up to 3,000/month and 100/day |
| **Your DNS provider** | Where studio1hq.com's DNS records live (GoDaddy, Namecheap, Cloudflare, Hostinger…) | Already have |

---

## 3. Create the secrets

Run each command once in a terminal and save the output somewhere safe (a password manager). **Never paste these into GitHub, chat or docs.**

```bash
# SESSION_SECRET (participant site)
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"

# NEON_AUTH_COOKIE_SECRET for the participant site
node -e "console.log(require('crypto').randomBytes(36).toString('base64url'))"

# NEON_AUTH_COOKIE_SECRET for the admin panel (a different value)
node -e "console.log(require('crypto').randomBytes(36).toString('base64url'))"
```

The Neon values (`DATABASE_URL`, `NEON_AUTH_BASE_URL`, `AWS_*` storage keys) are already in the participant site's `.env.local`. They were written there by `neon deploy`. You'll copy them into Vercel in steps 6 and 7.

---

## 4. Database (Neon)

The Neon project is already created and linked (`neon.ts` describes it). Before going live:

1. **Apply the database tables.** From the `hackathon` folder:
   ```bash
   npm run db:migrate
   ```
   It applies everything in `db/migrations/` once and skips what's already applied. You should see each file listed as `✓` or `· (already applied)`.

2. **Check the plan.** The free plan pauses the database when idle (the first request after a pause takes a second or two; the app retries automatically) and has monthly limits. For the live event, upgrade the Neon project to **Launch** in the Neon Console so it never runs out mid-event.

3. **Backups.** Neon keeps history automatically (point-in-time restore, length depends on plan). Before risky changes, create a branch in the Neon Console as a snapshot.

> Changing the database later: add a new numbered file in `db/migrations/` (for example `004_something.sql`), then run `npm run db:migrate`. Never edit a migration that has already run.

---

## 5. Email (Resend + DNS)

### 5.1 Add the domain in Resend
1. Sign up at [resend.com](https://resend.com).
2. **Domains → Add domain** → `mail.studio1hq.com` → region closest to your users.

Use the `mail.` subdomain, not `studio1hq.com` itself. Your normal inbox (`contact@studio1hq.com`) keeps working untouched, and event mail can never affect your main domain's reputation.

### 5.2 Add the DNS records
Resend shows 3–4 records. Add each one at your DNS provider exactly as shown. They usually look like:

| Type | Name (host) | Value | Purpose |
| --- | --- | --- | --- |
| MX | `send.mail` | `feedback-smtp.<region>.amazonses.com` (priority 10) | Bounces |
| TXT | `send.mail` | `v=spf1 include:amazonses.com ~all` | SPF: Resend may send for this subdomain |
| TXT | `resend._domainkey.mail` | long `p=MIGfMA0…` key | DKIM: signs every email |

Then add one more record yourself (helps Gmail/Yahoo trust you):

| Type | Name | Value |
| --- | --- | --- |
| TXT | `_dmarc.mail` | `v=DMARC1; p=none; rua=mailto:contact@studio1hq.com` |

Notes:
- Some providers want just the host part (`send.mail`); others want it in full (`send.mail.studio1hq.com`). Follow what your provider's form shows.
- On Cloudflare, set these records to **DNS only** (grey cloud).
- Click **Verify** in Resend. It can take from a few minutes up to a few hours. The domain must show **Verified** before mail will send.

### 5.3 Create the API key
**API Keys → Create** → permission **Sending access** → domain `mail.studio1hq.com`. Copy the key (starts with `re_`). It's shown only once.

### 5.4 Which emails the system sends

| Email | Sent when | Sent by |
| --- | --- | --- |
| "You're in: {team} is registered" | A team leader registers | Participant site |
| "You've been added to {team}" | Each teammate, at registration | Participant site |
| "You're on the Builder House launch list" | Someone joins the newsletter | Participant site |
| Announcement emails | An admin publishes with "Also email…" ticked, or presses **Email** | Admin panel |
| Admin test email | **Settings → Send me a test email** | Admin panel |
| Account emails (verify / reset password) | Neon Auth | Neon (see step 8.2) |

If the email settings are missing, signups still work. The emails are skipped and a line is logged.

---

## 6. Deploy the participant site (Vercel)

1. [vercel.com](https://vercel.com) → **Add New → Project** → import `Studio1HQ/Hackathon`.
2. Framework: **Next.js** (detected). Root directory: the repository root. Build command and output: leave the defaults.
3. **Settings → Functions → Region**: choose **Singapore (sin1)**. The database lives there, so every page loads faster.
4. **Settings → Environment Variables**: add the variables below for **Production** (and Preview, if you use preview deployments).

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://builderhouse.studio1hq.com` |
| `SESSION_SECRET` | from step 3 |
| `DEMO_LOGIN` | `off` |
| `DATABASE_URL` | from `.env.local` (the **pooled** one, host contains `-pooler`) |
| `DATABASE_URL_UNPOOLED` | from `.env.local` |
| `NEON_AUTH_BASE_URL` | from `.env.local` |
| `NEON_AUTH_JWKS_URL` | from `.env.local` |
| `NEON_AUTH_COOKIE_SECRET` | site value from step 3 |
| `AWS_ACCESS_KEY_ID` | from `.env.local` (Neon storage) |
| `AWS_SECRET_ACCESS_KEY` | from `.env.local` |
| `AWS_ENDPOINT_URL_S3` | from `.env.local` |
| `AWS_REGION` | from `.env.local` |
| `RESEND_API_KEY` | from step 5.3 |
| `EMAIL_FROM` | `Builder House <hello@mail.studio1hq.com>` |
| `EMAIL_REPLY_TO` | `contact@studio1hq.com` |
| `RELEASE_RESOURCES`, `RELEASE_CREDITS`, `RELEASE_PROBLEMS`, `RELEASE_SUBMISSIONS` | leave empty until you want them unlocked (see step 10) |
| `NEXT_PUBLIC_EVENT_START`, `NEXT_PUBLIC_EVENT_END`, `NEXT_PUBLIC_EVENT_VENUE` | leave empty until the dates and venue are announced |
| `ADMIN_EMAILS` | same owner emails as the admin panel (organisers preview every certificate) |
| `NEXT_PUBLIC_CERT_SIGNER1_NAME` / `_ROLE`, `NEXT_PUBLIC_CERT_SIGNER2_NAME` / `_ROLE` | names and roles printed as signatures on certificates |
| `NEXT_PUBLIC_REGISTRATION_OPEN` | leave empty while registrations are closed (landing page shows "coming soon"); set `true` on launch day and redeploy |

**Do not** set `DNS_SERVERS` on Vercel. That's only for local machines whose ISP blocks Neon. Also don't set the `DEMO_EMAIL`, `DEMO_PASSWORD`, `DEMO_NAME` or `DEMO_FULLNAME` demo values in production.

5. **Deploy.** When it finishes, open the `.vercel.app` address Vercel gives you and check the landing page loads.

6. **Custom domain:** **Settings → Domains → Add** `builderhouse.studio1hq.com`. Vercel shows a record to add at your DNS provider, usually:

   | Type | Name | Value |
   | --- | --- | --- |
   | CNAME | `builderhouse` | `cname.vercel-dns.com` |

   HTTPS is set up automatically once the record is live.

---

## 7. Deploy the admin panel (Vercel)

1. **Add New → Project** → import `Studio1HQ/hackathon-admin`. Region: **Singapore (sin1)**.
2. Environment variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | same pooled value as the site |
| `NEON_AUTH_BASE_URL` | same as the site |
| `NEON_AUTH_COOKIE_SECRET` | the **admin** value from step 3 (different from the site's) |
| `ADMIN_EMAILS` | owner emails, comma-separated, e.g. `souradeep@studio1hq.com,contact@studio1hq.com` |
| `NEXT_PUBLIC_SITE_URL` | `https://builderhouse.studio1hq.com` (used for links and images in emails) |
| `RESEND_API_KEY` | same key as the site |
| `EMAIL_FROM` | `Builder House <hello@mail.studio1hq.com>` |
| `EMAIL_REPLY_TO` | `contact@studio1hq.com` |

3. Deploy, then **Domains → Add** `admin.builderhouse.studio1hq.com` and add the CNAME Vercel shows (`admin.builderhouse` → `cname.vercel-dns.com`).

Owners in `ADMIN_EMAILS` can never be removed from inside the panel. Other organisers are added in **Settings → Admin access**. Every admin creates their own password on the admin login page ("First time here? Set up your admin account").

---

## 8. Neon Auth (logins)

### 8.1 Allow your domains
Neon Auth only accepts logins from approved addresses. From the `hackathon` folder (signed in with `neon login`):

```bash
neon neon-auth domain add https://builderhouse.studio1hq.com
neon neon-auth domain add https://admin.builderhouse.studio1hq.com
neon neon-auth domain list
```

If you also use Vercel's `.vercel.app` addresses for testing, add those too. Localhost is allowed by default.

> Symptom if you skip this: signing in fails with an "invalid domain" error.

### 8.2 Send account emails from your domain
By default, Neon Auth's own emails (email verification, password reset) come from Neon's shared sender. To send them from your domain:

Neon Console → your project → **Auth → Email / SMTP** → custom SMTP:

| Field | Value |
| --- | --- |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | your `re_` API key |
| Sender | `Builder House <hello@mail.studio1hq.com>` |

---

## 9. Check everything works (after deploying)

Do these in order on the live sites. Use a real inbox you can check.

**Participant site**
- [ ] Landing page loads on `https://builderhouse.studio1hq.com`, music plays after a click, no console errors.
- [ ] Newsletter form → "You're in" message → welcome email arrives.
- [ ] Register a test team (2 members, two real inboxes) → the leader lands on the dashboard → both emails arrive.
- [ ] Log out, log back in with the leader's password.
- [ ] `/dashboard` while logged out redirects to `/login`.
- [ ] Wrong password shows "Wrong email or password".
- [ ] Profile: upload a photo → it appears on the crew pass → **Download pass** saves a PNG.
- [ ] My team shows the registered team and members.

**Admin panel**
- [ ] `https://admin.builderhouse.studio1hq.com` → set up your admin account → dashboard shows the test team.
- [ ] Settings → System health: Postgres, Schema, Email (Resend) and Neon Auth all **OK**.
- [ ] **Send me a test email** → arrives.
- [ ] Publish an announcement → it appears in the participant dashboard's inbox.
- [ ] Publish one with **Also email all participants** → the test team receives it.
- [ ] Exports → each CSV downloads and opens in Excel or Google Sheets.
- [ ] Delete the test team → it disappears → Audit Logs shows the delete.
- [ ] Sign in with a non-admin account → refused.

When everything passes, delete the test team and test accounts (admin **Teams → Delete**; accounts in the Neon Console under **Auth → Users**).

---

## 10. Going-live checklist

- [ ] On launch day: `NEXT_PUBLIC_REGISTRATION_OPEN=true`, then redeploy, so Register / Log in appear on the landing page.
- [ ] `DEMO_LOGIN=off` on the participant site (no demo login on the public site).
- [ ] `SESSION_SECRET` and both `NEON_AUTH_COOKIE_SECRET`s set to long random values (different from your laptop's).
- [ ] `NEXT_PUBLIC_SITE_URL` is the real address, on **both** apps.
- [ ] Resend domain **Verified**; DMARC record added.
- [ ] Neon Auth trusted domains include both live addresses.
- [ ] Neon project on a paid plan for the event weekend.
- [ ] Event content in `lib/event.ts` (dates, venue, judges, mentors, sponsors, FAQ) and `lib/docs.ts` (handbook, policies) is final.
- [ ] When dates are confirmed, set `NEXT_PUBLIC_EVENT_START` / `_END` / `_VENUE` so Google shows the event.
- [ ] Unlock dashboard content on schedule with the release gates (ISO time with IST offset):
  ```
  RELEASE_RESOURCES=2027-01-10T09:00:00+05:30
  RELEASE_PROBLEMS=2027-01-12T10:00:00+05:30
  RELEASE_SUBMISSIONS=2027-01-12T10:00:00+05:30
  RELEASE_CREDITS=2027-01-10T09:00:00+05:30
  ```
  Empty means locked. After changing env vars on Vercel, **redeploy** for them to take effect.
- [ ] Google Search Console: add `https://builderhouse.studio1hq.com` (DNS TXT verification) and submit `https://builderhouse.studio1hq.com/sitemap.xml`.
- [ ] Share card check: paste the site link into WhatsApp/LinkedIn and confirm the preview image shows.

---

## 11. Day-to-day operations

| Task | Where |
| --- | --- |
| Add or remove an organiser | Admin → Settings → Admin access |
| Post an announcement (dashboard + optional email) | Admin → Announcements |
| Issue / revoke certificates and badges | Admin → Awards (participants see only what is issued; IDs verify at `/verify/<ID>`) |
| Download data | Admin → Exports (every export is logged) |
| See who did what | Admin → Audit Logs |
| Check system health / email | Admin → Settings |
| Change event text, dates, FAQ | Edit `lib/event.ts`, open a pull request and merge it (see below) |
| Change the database | New file in `db/migrations/`, then `npm run db:migrate` |
| Regenerate social images | See `socials/README.md` |

Every new commit on `main` redeploys that app automatically on Vercel, as long as Vercel accepts the commit's author (see below).

### Shipping changes: branch → pull request → merge

Vercel only builds commits made by accounts on the Vercel team that owns the project. Commits pushed straight to `main` by anyone else show **"Deployment was blocked"** on GitHub. So changes go through a pull request:

1. Work on a branch (e.g. `fix/footer-mobile`) and push the branch, not `main`.
2. Open a pull request into `main`. Vercel builds a preview of the branch, if the branch author has access.
3. **Merge it while signed in to GitHub as an account on the Vercel team** (the Studio1HQ account), using **Create a merge commit**. That merge commit belongs to the Vercel team account, so Vercel deploys it to production.
   Don't use "Squash and merge" or "Rebase and merge": those keep the branch author's name on the commit, and Vercel may block it again.
4. Delete the branch after merging.

If a commit on `main` was blocked anyway, a Vercel team member can open the project → **Deployments** → **Create Deployment** (branch `main`), or **Redeploy** the latest one.

---

## 12. Environment variable reference

### Participant site (`Studio1HQ/Hackathon`)

| Variable | Required | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public address. Used for links, sitemap, share cards, email images |
| `SESSION_SECRET` | Yes | Signs the demo-login cookie; without it demo sessions are refused in production |
| `DEMO_LOGIN` | Yes (`off`) | `open` / `credentials` / `off`. Off by default in production |
| `DEMO_EMAIL`, `DEMO_PASSWORD`, `DEMO_NAME`, `DEMO_FULLNAME`, `DEMO_TEAM` | No | Only for `DEMO_LOGIN=credentials` previews |
| `DATABASE_URL` | Yes | Neon Postgres, pooled connection (app traffic) |
| `DATABASE_URL_UNPOOLED` | Yes | Neon Postgres, direct connection (migrations) |
| `NEON_AUTH_BASE_URL` | Yes | Neon Auth endpoint for this branch |
| `NEON_AUTH_JWKS_URL` | Yes | Neon Auth public keys |
| `NEON_AUTH_COOKIE_SECRET` | Yes | Encrypts the cached session cookie (32+ characters) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | Yes | Neon Object Storage (profile photos) |
| `RESEND_API_KEY`, `EMAIL_FROM` | For email | Without them emails are skipped |
| `EMAIL_REPLY_TO` | No | Where replies go |
| `RELEASE_RESOURCES`, `RELEASE_CREDITS`, `RELEASE_PROBLEMS`, `RELEASE_SUBMISSIONS` | No | Unlock times for dashboard sections; empty = locked |
| `NEXT_PUBLIC_EVENT_START`, `NEXT_PUBLIC_EVENT_END`, `NEXT_PUBLIC_EVENT_VENUE` | No | Event details for Google results |
| `NEXT_PUBLIC_REGISTRATION_OPEN` | No | `true` shows Register / Log in on the landing page; otherwise "coming soon". /signup and /login work either way |
| `DNS_SERVERS` | Local only | e.g. `1.1.1.1,8.8.8.8` when your ISP's DNS refuses `*.neon.tech`. Never on Vercel |

### Admin panel (`Studio1HQ/hackathon-admin`)

| Variable | Required | What it does |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Same Neon database as the site |
| `NEON_AUTH_BASE_URL` | Yes | Same Neon Auth as the site |
| `NEON_AUTH_COOKIE_SECRET` | Yes | This app's own secret (not the site's) |
| `ADMIN_EMAILS` | Yes | Owners; always have admin access |
| `NEXT_PUBLIC_SITE_URL` | Yes | Participant site address (email links and images) |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO` | For email | Announcement emails and the test email |
| `DNS_SERVERS` | Local only | As above |

---

## 13. Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Sign-in fails with "invalid domain" | Add the site's address to Neon Auth trusted domains (step 8.1) |
| Emails never arrive, logs say "skipped" | `RESEND_API_KEY` / `EMAIL_FROM` missing on that app. Add them and redeploy |
| Resend says "domain not verified" | DNS records missing or not live yet (step 5.2); recheck spelling of the record names |
| Emails land in spam | Add the DMARC record; send from `mail.studio1hq.com`; avoid all-caps subjects |
| Images in emails are broken | `NEXT_PUBLIC_SITE_URL` is wrong or missing on the app that sent it |
| First page load after a quiet period is slow | Neon was paused (free plan); it wakes in a second or two and the app retries automatically |
| Admin login works but you're sent back to sign in | That email isn't in `ADMIN_EMAILS` or Settings → Admin access |
| Locally: every page shows "Internal Server Error" | The dev server is older than the code (e.g. after `npm install` or a Next.js upgrade). Stop it, delete the `.next` folder, run `npm run dev` again |
| Locally: `getaddrinfo ENOTFOUND … neon.tech` / "Query refused" | Your ISP's DNS blocks Neon. Set `DNS_SERVERS=1.1.1.1,8.8.8.8` in `.env.local`, or change your computer's DNS to 1.1.1.1 |
| Env var change has no effect | Vercel only reads env vars at deploy time. **Redeploy** after changing them |
| Demo login works on the live site | `DEMO_LOGIN` isn't `off`. Set it and redeploy |

---

## 14. Costs at a glance

| Service | Free tier | When to upgrade |
| --- | --- | --- |
| Vercel | Hobby (non-commercial) | Pro, $20/month per member, for a commercial event |
| Neon | Free (pauses when idle, monthly limits) | Launch plan for the event period |
| Resend | 3,000 emails/month, 100/day | Pro, $20/month, before emailing all participants at once |
| Domain / DNS | Already owned | n/a |
