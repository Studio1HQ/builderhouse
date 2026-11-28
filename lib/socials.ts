// Social media kit formats (shared by the render page, the artwork and scripts/render-socials.mjs).
export type Format = "post" | "story" | "landscape" | "x-header" | "linkedin-banner" | "moon" | "earth" | "moon-story" | "earth-story" | "jupiter" | "saturn" | "mars" | "neptune" | "venus" | "email-banner";
export const FORMATS: Record<Format, { w: number; h: number; file: string; label: string }> = {
  post: { w: 1080, h: 1080, file: "instagram-post-builder-house.png", label: "Instagram / LinkedIn post · 1080×1080" },
  story: { w: 1080, h: 1920, file: "instagram-story-builder-house.png", label: "Instagram / WhatsApp story · 1080×1920" },
  landscape: { w: 1200, h: 675, file: "x-linkedin-post-builder-house.png", label: "X / LinkedIn post · 1200×675" },
  "x-header": { w: 1500, h: 500, file: "x-header.png", label: "X header · 1500×500" },
  "linkedin-banner": { w: 1584, h: 396, file: "linkedin-banner.png", label: "LinkedIn banner · 1584×396" },
  moon: { w: 1080, h: 1080, file: "instagram-post-see-you-in-kolkata.png", label: "Minimal moon post · 1080×1080" },
  earth: { w: 1080, h: 1080, file: "instagram-post-build-something-real.png", label: "Minimal Earth post · 1080×1080" },
  "moon-story": { w: 1080, h: 1920, file: "instagram-story-see-you-in-kolkata.png", label: "Minimal moon story · 1080×1920" },
  "earth-story": { w: 1080, h: 1920, file: "instagram-story-build-something-real.png", label: "Minimal Earth story · 1080×1920" },
  jupiter: { w: 1080, h: 1080, file: "instagram-post-think-big.png", label: "Minimal Jupiter post · 1080×1080" },
  saturn: { w: 1080, h: 1080, file: "instagram-post-bring-your-team.png", label: "Minimal Saturn post · 1080×1080" },
  mars: { w: 1080, h: 1080, file: "instagram-post-ship-it.png", label: "Minimal Mars post · 1080×1080" },
  neptune: { w: 1080, h: 1080, file: "instagram-post-stay-tuned.png", label: "Minimal Neptune post · 1080×1080" },
  "email-banner": { w: 1200, h: 440, file: "email-banner.png", label: "Email header banner · 1200×440" },
  venus: { w: 1080, h: 1080, file: "instagram-post-registrations-open-soon.png", label: "Minimal Venus post · 1080×1080" },
};
