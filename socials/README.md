# Builder House 2027: social media kit

Ready-to-post images announcing the hackathon: Builder House, Kolkata's flagship hackathon, organized by Studio1. They use the same pixel art, logo and typography as the website.

## Launch series (solar system)

| File | Size | Use it for |
| --- | --- | --- |
| `instagram-post-builder-house.png` | 1080 × 1080 | Instagram / LinkedIn feed post |
| `instagram-story-builder-house.png` | 1080 × 1920 | Instagram / WhatsApp story |
| `x-linkedin-post-builder-house.png` | 1200 × 675 | X / LinkedIn post with link |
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

## Poster series (join the waitlist, coming soon)

Yellow pixel headline centred over deep space, with the sun and planets along the bottom, a satellite at the edge and a shooting star.

| File | Size | Use it for |
| --- | --- | --- |
| `instagram-post-join-the-waitlist.png` | 1080 × 1080 | Instagram square post |
| `instagram-portrait-join-the-waitlist.png` | 1080 × 1350 | Instagram portrait post |
| `instagram-story-join-the-waitlist.png` | 1080 × 1920 | Instagram story |
| `landscape-poster-join-the-waitlist.png` | 1920 × 1080 | Landscape poster / screen |
| `instagram-post-coming-soon.png` | 1080 × 1080 | Instagram square post |
| `instagram-portrait-coming-soon.png` | 1080 × 1350 | Instagram portrait post |
| `instagram-story-coming-soon.png` | 1080 × 1920 | Instagram story |
| `landscape-poster-coming-soon.png` | 1920 × 1080 | Landscape poster / screen |

The address on the button comes from `SITE_URL` in `lib/site.ts`. The wording lives in `POSTER_COPY` and the planet positions in `SCENES`, both in `components/socials/SocialArt.tsx`. To render only one set, add its prefix: `node scripts/render-socials.mjs http://localhost:3200 waitlist` (or `soon`).

## Call for partners (sponsors and communities)

Editorial posters: the headline runs the full width at the top, both logos sit under it, and a framed panel holds a picture with the partner page address on a tab at the bottom. Two styles: "Partner with us" on light paper with the ridge picture (`*-call-for-partners.png`), and "Call for community partners" on black with a yellow headline and a pixel-art hill picture, `public/socials-art/community-hill.png` (`*-community-partners.png`, same four sizes). Render them with the `partners` and `community` prefixes. For 4K copies (twice the pixels, saved in `socials/4k/`) add `2` after the prefix: `node scripts/render-socials.mjs http://localhost:3200 community 2`.

| File | Size | Use it for |
| --- | --- | --- |
| `instagram-post-call-for-partners.png` | 1080 × 1080 | Instagram square post |
| `instagram-portrait-call-for-partners.png` | 1080 × 1350 | Instagram portrait post |
| `instagram-story-call-for-partners.png` | 1080 × 1920 | Instagram story |
| `landscape-poster-call-for-partners.png` | 1920 × 1080 | Landscape poster / screen |

Render only this set with the `partners` prefix.

## Regenerating or adding images

The artwork lives in `components/socials/SocialArt.tsx`, and the formats are listed in `lib/socials.ts`. Each format renders at `/socials-kit/<format>`. That page is hidden from search engines and isn't linked anywhere on the site.

```bash
npm run build && npx next start -p 3200      # or: npx next dev -p 3200
node scripts/render-socials.mjs http://localhost:3200
```

The script uses your local Chrome. If Chrome is installed somewhere else, set `CHROME_PATH`. To add a format, add it to `lib/socials.ts`, give it a layout in `SocialArt.tsx`, and add it to the list in `scripts/render-socials.mjs`.

## Teaser (paused game screen)

The scene is a picture, `public/socials-art/teaser-scene.png`: an explorer on a ridge facing a planet's horizon at dusk. Over it the top reads like a game screen: "Coming soon" over a loading bar. One line at the bottom hints at what is coming. Made to make first-time viewers curious.

| File | Size | Use |
| --- | --- | --- |
| `instagram-post-teaser.png` | 1080 × 1080 | Instagram square post |
| `instagram-portrait-teaser.png` | 1080 × 1350 | Instagram portrait post |
| `instagram-story-teaser.png` | 1080 × 1920 | Instagram story |
| `landscape-poster-teaser.png` | 1920 × 1080 | Landscape poster / screen |

A second set uses another picture, `public/socials-art/teaser-field.jpg` (a lone figure in a field of grass under a huge planet), with the same words in the dark sky on the left: `instagram-post-teaser-2.png`, `instagram-portrait-teaser-2.png`, `instagram-story-teaser-2.png` and `landscape-poster-teaser-2.png`.

Layout lives in `TEASER` and `TeaserArt` in `components/socials/SocialArt.tsx`. Render only this set with the `teaser` prefix.
