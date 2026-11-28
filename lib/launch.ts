// Launch switch for the public landing page.
// While registrations are closed, the landing page shows "Coming soon" instead of Register / Log in.
// /signup, /login and the dashboard keep working when opened directly, so the team can test end to end.
// Open registrations: NEXT_PUBLIC_REGISTRATION_OPEN=true (then redeploy).
export const REGISTRATION_OPEN = process.env.NEXT_PUBLIC_REGISTRATION_OPEN === "true";
