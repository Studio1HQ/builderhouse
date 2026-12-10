/**
 * Google Analytics, in the same GA4 property as www.studio1hq.com ("studio1hq.com",
 * account Studio1). Both sites are on studio1hq.com, so someone who moves between
 * them counts as one visitor. In GA reports, split Builder House out by hostname
 * (builderhouse.studio1hq.com).
 *
 * Production only: components/Analytics.tsx loads it when VERCEL_ENV is
 * "production", so previews and `next dev` send nothing. There is no cookie
 * banner here, so visitors in the EEA, the UK and Switzerland stay at "denied"
 * (cookieless pings only). Ad storage is denied everywhere: the site runs no ads.
 * Referral links (?ref=NAME-CODE) never reach GA: RefTracker removes `ref` from the
 * address bar before gtag.js loads and reads the URL.
 */
export const GA_MEASUREMENT_ID = "G-2VTPYVBGWQ";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Results reported to GA besides page views. Each is sent once the server has accepted the form. */
export type AnalyticsEvent = "waitlist_signup" | "partner_application";

/** Sends one event to GA. Where GA isn't loaded (previews, `next dev`) it does nothing. */
export function trackEvent(name: AnalyticsEvent, params: Record<string, string> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, params);
}

/** EEA (EU + Iceland, Liechtenstein, Norway), the UK and Switzerland. */
const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

/**
 * The inline script that starts GA, in this order: consent defaults, the team
 * tag (the studio1_team cookie, set on studio1hq.com for anyone signed in to
 * the Studio1 dashboard, marks their visits as internal traffic), config, and
 * only then gtag.js. On phones gtag.js waits until the page has loaded and the
 * browser is idle, so it doesn't compete with the page's own scripts.
 */
export function gaInitScript(measurementId: string) {
  const id = JSON.stringify(measurementId);
  return `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
window.gtag=gtag;
var ads={ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
gtag("consent","default",Object.assign({analytics_storage:"denied",region:${JSON.stringify(CONSENT_REGIONS)}},ads));
gtag("consent","default",Object.assign({analytics_storage:"granted"},ads));
if(/(?:^|; )studio1_team=1(?:;|$)/.test(document.cookie))gtag("set",{traffic_type:"internal"});
gtag("js",new Date());
gtag("config",${id});
function load(){var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(${id});document.head.appendChild(s);}
if(window.matchMedia&&matchMedia("(max-width: 767px)").matches){var later=function(){if(window.requestIdleCallback)requestIdleCallback(load,{timeout:3000});else setTimeout(load,1);};if(document.readyState==="complete")later();else addEventListener("load",later,{once:true});}else load();`;
}
