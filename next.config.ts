import type { NextConfig } from "next";

// Security headers applied to every response.
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  // Verification builds use NEXT_DIST_DIR=.next-preview so they never overwrite
  // the `.next` folder a running `npm run dev` preview depends on.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // browsers always ask for /favicon.ico; serve the app icon so it never 404s
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon.svg" }];
  },
  async headers() {
    return [
      // everything except the handbook export page: never framed
      { source: "/((?!dashboard/handbook/print).*)", headers: SECURITY_HEADERS },
      // the handbook export page is loaded in a hidden same-origin frame to build the PDF
      {
        source: "/dashboard/handbook/print",
        headers: SECURITY_HEADERS.map((h) =>
          h.key === "X-Frame-Options" ? { ...h, value: "SAMEORIGIN" }
          : h.key === "Content-Security-Policy" ? { ...h, value: h.value.replace("frame-ancestors 'none'", "frame-ancestors 'self'") }
          : h),
      },
      // never cache personalised dashboard HTML or API writes at the CDN
      { source: "/dashboard/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/dashboard", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
    ];
  },
};

export default nextConfig;
