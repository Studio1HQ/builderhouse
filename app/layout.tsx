import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import RefTracker from "@/components/RefTracker";

// Same type setup as cycoders.in: Instrument Sans (variable 100–900) everywhere.
const instrumentSans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Builder House ’27 — a Studio 1 hackathon",
  description: "12 hours of endless possibilities. A hack day for building in AI, Web3 and Cybersecurity, by Studio 1.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. AssetSnip, Grammarly) add attributes
    // to <html>/<body> before React loads; this only silences attribute diffs on these two tags.
    <html lang="en" className={instrumentSans.variable} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <RefTracker />
        {children}
      </body>
    </html>
  );
}
