// Hackathon tracks (domains). Server-only, so the list never reaches the browser while it's hidden.
// Soft launch: tracks stay hidden on every page (landing, dashboard, submissions) until
// TRACKS_REVEALED=true is set in the environment. The landing page is static, so redeploy after changing it.
import "server-only";

export type TrackInfo = { name: string; icon: string; blurb: string; tags: string[] };

export const TRACKS_REVEALED = process.env.TRACKS_REVEALED === "true";

const ALL: TrackInfo[] = [
  { name: "AI", icon: "ai", blurb: "Agents, copilots and models that actually ship. Build the tool you wish existed.", tags: ["Agents", "RAG", "Copilots"] },
  { name: "Web3", icon: "web3", blurb: "Onchain apps, wallets and protocols, with UX a normal person can use.", tags: ["DeFi", "Wallets", "Infra"] },
  { name: "Cybersecurity", icon: "shield", blurb: "Break it, then fix it. Tooling that keeps builders and users safe.", tags: ["AppSec", "Privacy", "Tooling"] },
  { name: "FinTech", icon: "fintech", blurb: "Payments, credit and money tools built for how India actually spends.", tags: ["Payments", "UPI", "Lending"] },
  { name: "Sustainability", icon: "climate", blurb: "Climate, energy and civic tech that makes cities like Kolkata better to live in.", tags: ["Climate", "Energy", "Civic"] },
  { name: "Open Build", icon: "build", blurb: "Doesn't fit a box? Good. Bring the unusual idea and make it real.", tags: ["Dev tools", "Hardware", "Anything"] },
];

/** The tracks to show and accept. Empty while hidden. */
export const TRACKS: TrackInfo[] = TRACKS_REVEALED ? ALL : [];
