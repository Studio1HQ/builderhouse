# Builder House 2027

**A two-stage hackathon by [Studio1](https://studio1hq.com): a 48-hour online build sprint, then a 12-hour in-person finale in Kolkata.**

This repository holds the event website and the participant ("crew") dashboard. The whole experience is one continuous pixel-art journey from deep space down to the ground: scrolling the landing page is a descent from orbit, through the atmosphere and sky, to the grass.

![Builder House 2027: hero](docs/screenshots/hero.png)

---

## Screenshots

### Participant site

| Prize pool (pixel slot machine) | Login |
|---|---|
| ![Prize pool slot machine](docs/screenshots/prize-pool.png) | ![Login](docs/screenshots/login.png) |

| Crew dashboard | Certificates & badges |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Certificates and badges](docs/screenshots/certificates.png) |

| Handbook | Sticker book | Certificate verification |
|---|---|---|
| ![Handbook](docs/screenshots/handbook.png) | ![Sticker book](docs/screenshots/stickers.png) | ![Verify a certificate](docs/screenshots/verify.png) |

| Guidelines | 404 |
|---|---|
| ![Participant Handbook](docs/screenshots/guidelines.png) | ![404](docs/screenshots/404.png) |

<details><summary>Full landing page</summary>

![Landing page](docs/screenshots/landing.png)

</details>

### Admin panel ([Studio1HQ/hackathon-admin](https://github.com/Studio1HQ/hackathon-admin))

| Dashboard | Awards (issue & verify certificates) |
|---|---|
| ![Admin dashboard](docs/screenshots/admin-overview.png) | ![Admin awards](docs/screenshots/admin-awards.png) |

| Teams | Newsletter | Login |
|---|---|---|
| ![Admin teams](docs/screenshots/admin-teams.png) | ![Admin newsletter](docs/screenshots/admin-newsletter.png) | ![Admin login](docs/screenshots/admin-login.png) |

Screenshots use temporary sample data that was removed afterwards. Deployment: see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

---

## Highlights

**Landing site**
- Deep-space hero: a live, shaded pixel Earth plus Mercury through Pluto, a glittering starfield with a Milky Way band and meteors, and an animated astronaut and satellite.
- A pixel-art slot machine for the prize pool: dithered, animated cabinet, reels that spin and settle one by one, a lever you can pull (with sound), and Studio1 coins.
- Sections: About, Rounds & Timeline, Domains (pixel mosaic cards), Judges, Mentors, Team, Sponsors & Partners, Launch updates (newsletter), FAQ, and a ground scene with walkers and cyclists.
- An altimeter showing how far you are through the page, a launch preloader, a turntable music player (original chiptune tracks generated live in the browser), and pixel-art 404 and error screens.

**Crew dashboard** (`/dashboard`, sign-in required)
- Overview, Problem statements (sealed until release), Round timeline, Resources (gated by release date), Submit project, My team (invites, progress) and a live Leaderboard.
- Profile with avatar presets or a photo upload (optional pixelation), a downloadable and shareable **crew pass**, and a referral programme with live counts and goodies tiers.
- Certificates and rank badges (Participation, Top 30, Top 10, Second and First Runner-up, Winner), issued from the admin panel, each with a public verification ID (`/verify/<ID>`). Organisers see every certificate in preview.
- A printable pixel **sticker sheet** and a flip-book **Handbook** that downloads as a PDF in one click.
- Support through Discord tickets (set `NEXT_PUBLIC_DISCORD_URL`).

**Guidelines & policies:** Participant Handbook, Submission Guidelines, Code of Conduct, Travel Guidelines, Privacy Policy, Terms and Refund Policy.

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router) · React 19 · TypeScript
- Plain CSS, no UI framework. Instrument Sans via `next/font`.
- All pixel art is procedural or hand-mapped and rendered to SVG/Canvas. There are no image assets except the brand logos.
- Web Audio for the chiptune player and UI sounds.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

```bash
npm run build && npm start   # production build
```

### Environment variables

| Variable | Purpose |
|----------|---------|
| `SESSION_SECRET` | Signs the dashboard session cookie. Use a long random string. |
| `DEMO_EMAIL`, `DEMO_PASSWORD` | Preview login for the dashboard. Replace with real auth before launch. |
| `DEMO_NAME`, `DEMO_FULLNAME` | Display name and full name used across the dashboard, pass and certificates. |
| `RELEASE_RESOURCES`, `RELEASE_CREDITS`, `RELEASE_PROBLEMS`, `RELEASE_SUBMISSIONS` | ISO dates that unlock gated content. Unset means locked. |

## Project structure

```
app/                 routes: landing, /login, /signup, /dashboard/*, /[doc] policies, API routes
  api/               login · logout · newsletter · referral
  dashboard/         crew dashboard pages + styles
components/          UI + pixel art (planets, stars, sprites, logo, player, preloader…)
  dash/              dashboard components (shell, pass, certificates, sticker book, flip-book…)
lib/                 content (event.ts, docs.ts), auth/session, rate limiting, store, renderers
public/              brand logos
```

Event content (dates, people, sponsors, FAQ, prize pool) lives in **`lib/event.ts`**. Tracks (domains) live in **`lib/tracks.ts`**. Guideline and policy copy lives in **`lib/docs.ts`**.

### Soft launch

- **Tracks are hidden** everywhere (landing page, dashboard, submission form and API) until `TRACKS_REVEALED=true` is set in the environment. `lib/tracks.ts` is server-only, so the list never reaches the browser while hidden. Redeploy after changing it, since the landing page is static.
- **The prize pool is a surprise.** While `EVENT.prizePool` is `null`, the slot machine lands on `???`. Set it to the amount in rupees to show the number again.

## Security & scale

- HMAC-signed session cookies, a middleware-gated dashboard, rate-limited APIs, security headers, and server-side release gating, so locked content is never sent to the browser.
- Static pre-rendering and CDN caching, cached read APIs, and visibility-aware polling.

See **[docs/SCALING.md](docs/SCALING.md)** for the production plan (Postgres, Redis, queues/Kafka, observability, load testing).

## Design system

The theme, section order, art inventory, colour, type and do/don't rules are documented in **[docs/THEME.md](docs/THEME.md)**.

## Credits

Builder House 2027 · a Studio1 event · © Studi01hq Pvt. Ltd.
