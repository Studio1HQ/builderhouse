import Script from "next/script";
import { GA_MEASUREMENT_ID, gaInitScript } from "@/lib/analytics";

/** Google Analytics (see lib/analytics.ts). Renders nothing outside production deployments. */
export default function Analytics() {
  if (process.env.VERCEL_ENV !== "production") return null;
  return (
    <Script id="ga-init" strategy="afterInteractive">
      {gaInitScript(GA_MEASUREMENT_ID)}
    </Script>
  );
}
