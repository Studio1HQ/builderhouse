// Demo login: lets the dashboard be previewed without a real account (real accounts use Neon Auth).
// DEMO_LOGIN = "open" (any email + password), "credentials" (only DEMO_EMAIL + DEMO_PASSWORD) or "off".
// Default: "open" while developing, "off" in production. Never leave it open on a public deployment.
export type DemoLoginMode = "open" | "credentials" | "off";
const rawMode = (process.env.DEMO_LOGIN || "").trim().toLowerCase();
export const DEMO_LOGIN: DemoLoginMode =
  rawMode === "open" || rawMode === "credentials" || rawMode === "off" ? rawMode
  : process.env.DEMO_OPEN_LOGIN === "false" ? "credentials" // legacy setting
  : process.env.NODE_ENV === "production" ? "off" : "open";
export const DEMO_LOGIN_ENABLED = DEMO_LOGIN !== "off";

export const DEMO_EMAIL = (process.env.DEMO_EMAIL || "demo@example.com").toLowerCase();
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "";
export const DEMO_NAME = process.env.DEMO_NAME || "Souradeep";
export const DEMO_FULLNAME = process.env.DEMO_FULLNAME || "Souradeep Pradhan";
// Demo: team shown on the crew pass when the signed-in email has no registered team.
export const DEMO_TEAM = process.env.DEMO_TEAM || "";
export const SESSION_COOKIE = "bh_session";
export const SESSION_VALUE = "demo";
