// Site-wide SEO constants. Set NEXT_PUBLIC_SITE_URL to the real domain before launch.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://builderhouse.studio1hq.com").replace(/\/$/, "");
export const SITE_NAME = "Builder House 2027";
export const SITE_TITLE = "Builder House 2027 · Kolkata's flagship hackathon by Studio1";
export const SITE_DESCRIPTION =
  "Builder House 2027 is Kolkata's flagship hackathon by Studio1: a two-stage hackathon in West Bengal, India, with a 48-hour online sprint and a 12-hour in-person finale across AI, Web3, Cybersecurity, FinTech, Sustainability and Open Build. ₹1,00,000+ in prizes, credits and swag.";
export const KEYWORDS = [
  "Builder House", "Builder House 2027", "Studio1 hackathon",
  "hackathon in Kolkata", "Kolkata hackathon", "Kolkata hackathon 2027", "flagship hackathon Kolkata",
  "West Bengal hackathon", "hackathon in West Bengal", "hackathon India 2027", "student hackathon Kolkata",
  "AI hackathon Kolkata", "Web3 hackathon India", "cybersecurity hackathon Kolkata", "offline hackathon Kolkata",
  "in-person hackathon West Bengal", "college hackathon Kolkata", "tech events Kolkata 2027",
];
// Kolkata, West Bengal (for geo meta tags)
export const GEO = { region: "IN-WB", placename: "Kolkata, West Bengal, India", lat: 22.5726, lng: 88.3639 };

/** Builder House Discord invite. Support works by opening a ticket there. Set NEXT_PUBLIC_DISCORD_URL. */
export const DISCORD_URL = (process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/cCbjnxVhzx").trim();
