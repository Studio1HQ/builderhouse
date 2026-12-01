import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { DOCS, isComingSoon } from "@/lib/docs";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/signup`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/partner`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 },
    ...DOCS.filter((d) => !isComingSoon(d)).map((d) => ({ url: `${SITE_URL}/${d.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: d.group === "Guidelines" ? 0.7 : 0.4 })),
  ];
}
