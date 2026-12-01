# Builder House ’27 — Theme & Site Spec

Builder House ’27 is a hackathon by **Studio1**. This file is the source of truth for the look, the section order and the rules. Read it before changing anything on the site.

---

## 1. The idea

**One continuous journey from deep space down to the ground.** Scrolling the page is a descent:

> deep space → orbit → atmosphere → blue sky → low sky → ground (grass) → soil (footer)

Every section is one altitude band. Section backgrounds hand off colours exactly (each section's bottom colour = the next section's top colour), so there are **no visible seams**. A fixed **altimeter** on the right shows the descent (400 km → 0 m).

All illustration is **pixel art**: hand-drawn or procedurally generated, shaded with dithering, and rendered crisp (`image-rendering: pixelated`, `shape-rendering: crispEdges`). Pixel art fills the **background**. Content sits on top in clean, sleek glass UI.

## 2. Section order (do not reorder without asking)

| # | Section | id | Altitude / background | Tone | Content |
|---|---------|----|-----------------------|------|---------|
| 1 | Hero | `top` | Deep space, pure black `#000` | dark | Chip, title `builder house ’27`, "by Studio1" **right-aligned under the title**, one-line lede, Register + Explore buttons, pixel Earth rising from the bottom |
| 2 | About | `about` | Orbit, black | dark | Welcome title + body, stat row, 4 fact cards (Date, Location, Team size, Format) with pixel icons |
| 3 | Timeline | `timeline` | Outer space, black | dark | Rounds & schedule as a vertical timeline. Each item shows "Coming soon" until dates are set |
| 4 | Domains | `domains` | Atmosphere, black → `#1f63bf` | dark | Track cards from `lib/tracks.ts`. Hidden until `TRACKS_REVEALED=true`; while hidden, Judges carries this black → blue fade (`.judges-fade`) |
| 5 | Judges | `judges` | High sky `#1f63bf → #2a74d3` | dark | Placeholder cards ("Revealing soon") until announced |
| 6 | Mentors | `mentors` | Sky `#2a74d3 → #4d96ea` | dark | Placeholder cards until announced |
| 7 | Team | `team` | Low sky `#4d96ea → #9ccffb` | light | Crew cards (role shown, name "Revealing soon" until filled) |
| 8 | Sponsors | `sponsors` | `#9ccffb → #cfe8ff` | light | Tiers: **Sponsors, Chapter Partners, Partners, Community Partners**. Dashed placeholder logo slots |
| 9 | FAQ | `faq` | Ground `#cfe8ff → #ecf6ff` + pixel landscape | light | FAQ accordion on light glass. Pixel hills, swaying trees, bushes, grass strip at the bottom |
| 10 | Footer | — | Soil `#2a1a0e` with pixel speckle | dark | Stacked pixel logo, by Studio1, links, © line |

**Not included yet:** Workshops & talks (planned for later. Don't add them until asked).

`data-tone="dark|light"` on each section switches the glass navbar and the altimeter between their dark and light styles.

## 3. Art inventory (all pixel art)

| Asset | Where | File |
|-------|-------|------|
| Earth (rotating, shaded, clouds, city lights on the night side, atmosphere rim) | Hero | `components/PixelPlanet.tsx` (`kind="earth"`) |
| Moon (craters), Mars, Jupiter (bands + red spot), Saturn (rings), Neptune | Hero / About / Timeline | `PixelPlanet.tsx` |
| Starfield: twinkling cross-stars in white, yellow, blue and purple, plus shooting stars | Background of hero → timeline (one layer, fades out in the atmosphere) | `components/PixelStars.tsx` |
| Astronaut (shaded, flying pose) | Hero, About | `components/Sprites.tsx` → `Astronaut` |
| Satellites | Hero, Timeline | `Sprites.tsx` → `Satellite` |
| Rockets (animated flame) | Timeline (flies across), Domains (scroll-linked launch) | `Sprites.tsx` → `Rocket` |
| Black holes (accretion disk + lensed arc) | Hero, Timeline | `Sprites.tsx` → `BlackHole` |
| Meteors (flaming, falling diagonally) | Hero, Timeline | `Sprites.tsx` → `Meteor` |
| Sun, clouds | Judges → FAQ | `components/PixelArt.tsx` |
| Birds (2-frame wing flap) | Mentors, Sponsors | `Sprites.tsx` → `Bird` |
| Hills, trees, pines, bushes, grass | FAQ / ground | `Sprites.tsx`, `PixelArt.tsx` (`grassTile`) |
| Pixel icons (ai, web3, shield, build, calendar, pin, team, globe) | Fact cards, domain cards | `Sprites.tsx` → `PixelIcon` |
| Mystery crew helmet "?" avatar | Judges / Mentors / Team placeholders | `Sprites.tsx` → `MysteryCrew` |
| Builder House logo (black-hole emblem + pixel wordmark, `currentColor` = white on dark) | Navbar (`inline`), footer (`stacked`) | `components/PixelLogo.tsx` |

**Art rules**
- Space is **deep black (`#000`) and glittery**. No blue or purple glows in space. Colour comes only from planets, stars and sprites.
- Keep one consistent light direction (upper-left) across all shaded art.
- Animate everything gently: planets bob, the astronaut floats, satellites and rockets cross, meteors fall, clouds drift, trees sway, birds flap.
- Respect `prefers-reduced-motion`. Animations stop and the meteors, flying rockets and birds hide.

## 4. Typography

Same as cycoders.in:
- **Instrument Sans** (Google Fonts, variable 100–900, via `next/font` → `--font-instrument-sans`) for everything.
- Hero title: 700, tracking −0.055em, **pure white**, one line (`builder house ’27`).
- Section titles: 600, tracking −0.04em. Eyebrows: 13px, 500, uppercase, +0.12em.
- Don't use any other font. No serif or italic numerals (they were removed on request).

## 5. Colour

| Token | Value | Use |
|-------|-------|-----|
| Space | `#000000` | Hero → timeline |
| Blue | `#1a7fe8` (deep `#0d63c9`) | Primary button, accents on light sections |
| Sky ramp | `#1f63bf → #2a74d3 → #4d96ea → #9ccffb → #cfe8ff → #ecf6ff` | Section gradients |
| Ink | `#0b0b0f` | Text on light sections |
| Status green | `#7be05a` | "Coming soon" pixel dot, altimeter marker |
| Soil | `#2a1a0e` | Footer |
| Studio1 orange | `#F97316` | Only inside the official Studio1 logo |

## 6. UI components

- **Glass panels** (`.glass`, `.glass-light`): translucent gradient, 1px light border, `backdrop-filter: blur(18px)`, inset top highlight. Use `.glass-light` on light sections.
- **Buttons** must look real:
  - `.btn-primary`: tactile blue key with a gradient, inset highlight, a 2px bottom lip and a coloured shadow. It presses down on `:active`.
  - `.btn-glass` (dark) and `.btn-glass-light` (light): frosted, and their colour matches the blur behind them.
- **Navbar**: floating glass bar that flips between dark and light glass based on the section under it.
- **Chips**: pill with a blinking pixel status dot. Use them for "Coming soon".
- **Reveal**: content fades and rises in as it scrolls into view (`components/Reveal.tsx`).
- **ScrollFX** (`components/ScrollFX.tsx`): one rAF loop that runs parallax (`data-parallax`), the rocket launch (`data-launch`), the navbar tone and the altimeter.

## 6b. Music: cassette player (navbar)

- `components/MusicPlayer.tsx`: a pixel **turntable** (record spins, tone arm swings onto the record while playing). The navbar shows a mini turntable; click it to open the full player (click the big turntable to play/pause, segmented progress bar, prev/next, mute, volume, playlist).
- The playlist is `PLAYLIST` in `lib/event.ts`. **Config Chase** plays first, then the next track, then it loops. Tracks change instantly at full volume, with no fades.
- Audio files go in `public/audio/` (`config-chase.mp3`, `track-2.mp3`). Use only audio you own or have a licence for. Don't rip audio from YouTube: that breaks YouTube's terms, and a hidden YouTube player used only for its sound breaks YouTube's API policies.
- Browsers block sound until the visitor interacts, so playback starts on the first click, tap or key press anywhere. Mute, volume and pause are remembered in `localStorage`.

## 6c. Other pages

| Route | Purpose |
|-------|---------|
| `/login` | Deep-space page: astronaut + **Crew Pass** ID card on the left, glass login form on the right. Logging in shows "dashboard unlocks when registrations open". |
| `/signup` | Same shell. Full registration form (name, email, password, org, role, domain, team status, GitHub, LinkedIn). Until registrations open it saves the person to the launch list via `/api/newsletter` (`source: "signup-interest"`). |
| `/dashboard` | Locked crew dashboard. The **sidebar** has a pixel menu with lock icons and the **Mission track**, the dashed vertical tracker that used to be the landing page altimeter (it was removed from the landing page on request). Main area: "Registrations haven't opened yet" panel + Crew Pass. Uses the green pixel **custom scrollbars**. |
| `/api/newsletter` | POST `{ email, note?, source? }` → validates, dedupes, appends to `data/newsletter.json` (git-ignored). Has a honeypot field. On serverless hosts, swap the file store for a DB or email provider. |

The footer has a **newsletter + feedback** form (`components/Newsletter.tsx`).

## 6d. Hero composition (first impression — keep it deliberate)

- Centre: typing status chip (`TypeChip`) → **text title** "builder house ’27" in Instrument Sans 700, pure white (NOT the pixel font; pixel lettering is only for the navbar and footer logos) → "by Studio1" right-aligned → one-line lede → Register / Explore.
- Left: Saturn (top) with a tiny Neptune, astronaut drifting below. Right: Jupiter cropped by the edge, Mars lower.
- Bottom: Earth rising, Moon at its left limb, a satellite orbiting in front.
- Background: a subtle Milky Way band plus glowing, twinkling cross-stars, with occasional realistic meteors (canvas, in `PixelStars`).
- Each object has its own parallax depth (`data-parallax`).

## 7. Brand

- Hero shows **"by [Studio1 logo]" right-aligned under the title**.
- Use the **current** Studio1 logo (solid orange `#F97316` mark). Files: `public/studio1-logo-dark.svg` (dark backgrounds) and `public/studio1-logo.svg` (light). They come from `../webiste/public/brand/assets/`. Don't use the old red→orange gradient version.

## 8. Content

All copy, dates, people and sponsors live in **`lib/event.ts`**. Placeholders render automatically:
- empty `name` → "Revealing soon" card with the mystery helmet
- empty sponsor `logos` → dashed "Coming soon" slots
- anything with no date uses `SOON` ("Coming soon")

## 9. Do / Don't

- **Do** keep it sleek: lots of space, few words, clean glass UI over rich pixel art.
- **Do** keep the space → ground order and seamless gradients.
- **Don't** add sections, marquees, badges or copy that weren't asked for.
- **Don't** invent dates, venues, prizes, names or sponsors. Use the placeholders.
- **Don't** use blue or purple nebula glows in space, non-pixel illustrations, or a second typeface.

## 10. Stack

Next.js 15 (App Router) + React 19 + TypeScript. Plain CSS in `app/globals.css`, no Tailwind. Run `npm run dev`. Build with `npm run build`.

## 11. Fallback screens & preview safety

- `app/not-found.tsx` (404 "Lost in space."), `app/error.tsx` ("Houston, we have a problem." with Try again), `app/global-error.tsx` (dependency-free last resort), `app/loading.tsx` (pixel "Launching" bar). All share `components/SpaceScreen.tsx`.
- **Never delete or rebuild `.next` while `npm run dev` is running.** For verification builds use `NEXT_DIST_DIR=.next-preview npx next build` (see `next.config.ts`). That keeps the live preview working.

## 12. Demo login (preview only)

- `/login` posts to `/api/login`. With the demo credentials (`lib/demoAuth.ts`, overridable via `DEMO_EMAIL` / `DEMO_PASSWORD` / `DEMO_NAME`), it sets an httpOnly `bh_session` cookie and opens `/dashboard`, which reads the cookie on the server and shows the unlocked view with the user's crew pass. `/api/logout` clears it.
- This is **not real authentication**. Replace it with a proper auth provider before registrations open.

## 13. Style rules added from feedback

- No glow under buttons, no drop shadows on cards, no frosted-glass crew or newsletter cards (solid surfaces).
- No arrow icons in buttons or links ("Register", "Back to site").
- Domain cards use their own solid colours: AI orange, Web3 violet, Cybersecurity green, Open Build pink.
- Crew placeholders are pixel silhouettes with a "?" plus "To be announced". No fake faces.
- The native page scrollbar is hidden. The altimeter shows progress, and its colour follows the section behind it.

## 14. Crew dashboard (`/dashboard/*`)

Pure black (`#000`), solid surfaces (`#0b0b0e` sidebar, `#0f0f13` cards), 1px hairlines, the same tactile buttons as the site, no glow, no glass. Instrument Sans throughout and pixel icons for navigation. Signed-in only: `middleware.ts` sends anyone else to `/login?next=…`.

- **Shell** (`components/dash/DashShell.tsx`): sidebar with *Mission* (Overview, Problem statements, Round timeline, Resources, Submit project, My team, Leaderboard) and *Account* (Profile, Settings, Notifications, Certificates, Handbook) groups. The profile button at the bottom opens Profile / Settings / Notifications / Log out. The top bar has breadcrumbs, notifications and your avatar. On mobile the sidebar becomes a drawer.
- **Overview**: avatar + "Welcome, {name}", stat cards (Venue, Next milestone, Team progress, Rank), timeline, announcements and quick links.
- **Profile**: avatar picker (6 pixel avatars, saved per browser) and the **crew pass**. The crew pass appears only here.
- **Handbook**: a book (cover, chapters, running heads, page footers) on cream paper, with a chapter list, a reading-progress bar and a pixel scrollbar. Deep links work, e.g. `#judging`.
- Team invites, settings and read notifications are stored in the browser for the demo. Swap them for real API calls when the backend exists.

## 15. Dashboard extras

- **Sidebar**: Mission (Overview, Round timeline, Problem statements, Submit project, My team, Leaderboard) + Library (Resources, Handbook, Certificates, Sticker book). Account pages (Profile, Settings, Notifications, Log out) live **only** in the profile dropdown (sidebar bottom + top-right avatar).
- **Page heads**: title + one-line description. No small uppercase labels above titles.
- **Profile**: preset pixel avatars or **upload your own photo** (optional Pixelate). *Copy prompt* copies an AI prompt for a pixel portrait; the prompt text itself is not shown. The crew pass shows the BUILDER HOUSE 2027 logo, the Studio1 mark and a 2027 badge. It sits straight, with **Download pass** and a **Share image** sheet (X, LinkedIn, WhatsApp, Telegram, Facebook, Instagram, device share, copy link), all carrying the user's referral link.
- **Referrals**: `/?ref=CODE` is recorded by `RefTracker`, and sign-ups credit the referrer. `/api/referral` stores counts in `data/referrals.json`. Profile shows visits and sign-ups plus goodies tiers (3 / 10 / 25). The Leaderboard has a live Referrals tab (10 s refresh) and a Projects tab (after Round 1).
- **Certificates** (`lib/certs.ts`): Participation, Top 30 Finalist, Top 10 Finalist, Winner. The tier is the headline, then "Presented to", the name, the event line, two signatures and an ID. The right-hand pixel panel shows a planet by tier (Moon, Earth, Saturn, Sun) and the astronaut, and both logos are present. Downloads are clean PNGs (no watermark).
- **Badges** (`lib/medals.ts`): pixel medals (striped ribbon + gold coin) in blue, violet, green and red for Builder, Top 30, Top 10 and Winner. They come as square shareable cards with both logos.
- **Sticker book** (`lib/stickers.ts`): one A5 sheet with 9 die-cut pixel stickers (logo, Studio1, astronaut, rocket, star, ringed planet, Earth, coffee mug, laptop) and sparkles. Download a single sticker or the full sheet.
- **Handbook**: a centred book with a 3D page-turn (`components/dash/FlipBook.tsx`). Every page carries "Builder House 2027 · by Studio1". Turn pages with buttons, arrow keys or the chapter menu.
