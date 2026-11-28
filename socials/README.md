# Builder House 2027: social media kit

Ready-to-post images announcing the hackathon. They use the same pixel art, logo and typography as the website.

## Launch series (solar system)

| File | Size | Use it for |
| --- | --- | --- |
| `instagram-post-coming-soon.png` | 1080 × 1080 | Instagram / LinkedIn feed post |
| `instagram-post-prize-pool.png` | 1080 × 1080 | Prize pool announcement |
| `instagram-story-coming-soon.png` | 1080 × 1920 | Instagram / WhatsApp story |
| `x-linkedin-post-coming-soon.png` | 1200 × 675 | X / LinkedIn post with link |
| `x-header.png` | 1500 × 500 | X profile header |
| `linkedin-banner.png` | 1584 × 396 | LinkedIn page banner |

## Minimal series (one planet, one line)

| File | Size | Line |
| --- | --- | --- |
| `instagram-post-see-you-in-kolkata.png` | 1080 × 1080 | See you in Kolkata. |
| `instagram-post-build-something-real.png` | 1080 × 1080 | Build something real. |
| `instagram-post-think-big.png` | 1080 × 1080 | Think big. Ship bigger. |
| `instagram-post-bring-your-team.png` | 1080 × 1080 | Bring your team. |
| `instagram-post-ship-it.png` | 1080 × 1080 | Ship it. |
| `instagram-post-stay-tuned.png` | 1080 × 1080 | Stay tuned. |
| `instagram-post-registrations-open-soon.png` | 1080 × 1080 | Registrations open soon. |
| `instagram-story-see-you-in-kolkata.png` | 1080 × 1920 | See you in Kolkata. (story) |
| `instagram-story-build-something-real.png` | 1080 × 1920 | Build something real. (story) |

## Regenerating or adding images

The artwork lives in `components/socials/SocialArt.tsx`, and the formats are listed in `lib/socials.ts`. Each format renders at `/socials-kit/<format>`. That page is hidden from search engines and isn't linked anywhere on the site.

```bash
npm run build && npx next start -p 3200      # or: npx next dev -p 3200
node scripts/render-socials.mjs http://localhost:3200
```

The script uses your local Chrome. If Chrome is installed somewhere else, set `CHROME_PATH`. To add a format, add it to `lib/socials.ts`, give it a layout in `SocialArt.tsx`, and add it to the list in `scripts/render-socials.mjs`.
