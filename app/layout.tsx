import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import { GEO, KEYWORDS, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import RefTracker from "@/components/RefTracker";
import { MusicProvider } from "@/components/MusicContext";
import ClickSound from "@/components/ClickSound";
import Analytics from "@/components/Analytics";

// Same type setup as cycoders.in: Instrument Sans (variable 100–900) everywhere.
const instrumentSans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s · Builder House 2027" },
  description: SITE_DESCRIPTION,
  keywords: KEYWORDS,
  applicationName: SITE_NAME,
  authors: [{ name: "Studio1", url: "https://studio1hq.com" }],
  creator: "Studio1",
  publisher: "Studio1",
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: "/", siteName: SITE_NAME, title: SITE_TITLE, description: SITE_DESCRIPTION, locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  other: {
    "geo.region": GEO.region,
    "geo.placename": GEO.placename,
    "geo.position": `${GEO.lat};${GEO.lng}`,
    ICBM: `${GEO.lat}, ${GEO.lng}`,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. AssetSnip, Grammarly) add attributes
    // to <html>/<body> before React loads; this only silences attribute diffs on these two tags.
    <html lang="en" className={instrumentSans.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <RefTracker />
        <ClickSound />
        <MusicProvider>{children}</MusicProvider>
        <Analytics />
      </body>
    </html>
  );
}
