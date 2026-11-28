import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // AI crawlers are welcome on public pages (GEO); private areas are excluded for everyone.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/api/", "/socials-kit"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
