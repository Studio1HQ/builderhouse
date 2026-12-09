import { EVENT } from "@/lib/event";
import { GEO, LEGAL_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { REGISTER_URL, REGISTRATION_OPEN } from "@/lib/launch";

/**
 * Structured data for search & answer engines (SEO / AEO / GEO):
 * Organization, WebSite, FAQPage, and an Event once a start date is set
 * (NEXT_PUBLIC_EVENT_START, ISO 8601 — Google requires a real date for Event).
 */
export default function JsonLd() {
  const org = {
    "@context": "https://schema.org", "@type": "Organization", name: "Studio1", legalName: LEGAL_NAME,
    url: "https://studio1hq.com", logo: `${SITE_URL}/studio1-logo.svg`,
  };
  const site = {
    "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL,
    description: SITE_DESCRIPTION, inLanguage: "en-IN", publisher: { "@type": "Organization", name: "Studio1", legalName: LEGAL_NAME },
  };
  const faq = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: [
      { q: "What is Builder House 2027?", a: SITE_DESCRIPTION },
      { q: "Where is Builder House 2027 held?", a: "In Kolkata, West Bengal, India. The venue will be announced soon." },
      { q: "What is the prize pool?", a: EVENT.prizePool
        ? `₹${EVENT.prizePool.toLocaleString("en-IN")}+ in credits, goodies, swags, certificates, prizes and more.`
        : "It's a surprise for now. The prize pool will be announced soon, along with goodies, swag and certificates." },
      ...EVENT.faq.map((f) => ({ q: f.q, a: f.a })),
    ].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const start = process.env.NEXT_PUBLIC_EVENT_START;
  const event = start ? {
    "@context": "https://schema.org", "@type": "Hackathon" as string, name: SITE_NAME, description: SITE_DESCRIPTION,
    startDate: start, endDate: process.env.NEXT_PUBLIC_EVENT_END || start,
    eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place", name: process.env.NEXT_PUBLIC_EVENT_VENUE || "Kolkata",
      address: { "@type": "PostalAddress", addressLocality: "Kolkata", addressRegion: "West Bengal", addressCountry: "IN" },
      geo: { "@type": "GeoCoordinates", latitude: GEO.lat, longitude: GEO.lng },
    },
    organizer: { "@type": "Organization", name: "Studio1", legalName: LEGAL_NAME, url: "https://studio1hq.com" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR", availability: "https://schema.org/InStock", url: REGISTRATION_OPEN ? REGISTER_URL : `${SITE_URL}/#updates` },
    image: [`${SITE_URL}/opengraph-image`],
  } : null;
  if (event) event["@type"] = "Event";
  const graphs = [org, site, faq, event].filter(Boolean);
  return (
    <>
      {graphs.map((g, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(g) }} />
      ))}
    </>
  );
}
