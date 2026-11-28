// Demo-only login so the dashboard can be previewed before registrations open.
// Not real authentication: replace with a proper auth provider before launch.
// Override the credentials with DEMO_EMAIL / DEMO_PASSWORD env vars.
export const DEMO_EMAIL = (process.env.DEMO_EMAIL || "souradeep@studio1hq.com").toLowerCase();
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "souradeep@studio1hq.com";
export const DEMO_NAME = process.env.DEMO_NAME || "Souradeep";
export const DEMO_FULLNAME = process.env.DEMO_FULLNAME || "Souradeep Pradhan";
export const DEMO_TEAM = process.env.DEMO_TEAM || "Studio1 Crew";
export const DEMO_ROLE = process.env.DEMO_ROLE || "Dev";
// Demo mode: any email + password logs in. Set DEMO_OPEN_LOGIN=false to require the demo credentials.
export const DEMO_OPEN_LOGIN = process.env.DEMO_OPEN_LOGIN !== "false";
export const SESSION_COOKIE = "bh_session";
export const SESSION_VALUE = "demo";
