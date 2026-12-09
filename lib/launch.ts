// Launch switch for the public landing page.
// Registration and log in live on the Studio1 hackathons platform ("Hackathons by Studio1"); this site has no
// log in or sign up pages of its own. /login and /signup only forward people (app/login, app/signup):
//   - registrations closed (default): to the waitlist on the landing page;
//   - registrations open: to the platform (Builder House's hackathon page to register, the platform log in).
// Open registrations: NEXT_PUBLIC_REGISTRATION_OPEN=true and NEXT_PUBLIC_PLATFORM_URL=https://<platform> (then redeploy).
// Without a platform URL registrations stay closed, so no button ever points nowhere.

/** The platform's public address, e.g. https://hackathons.example.com (no trailing slash). */
export const PLATFORM_URL = (process.env.NEXT_PUBLIC_PLATFORM_URL || "").replace(/\/$/, "");
/** Builder House's slug on the platform. */
export const PLATFORM_HACKATHON = process.env.NEXT_PUBLIC_PLATFORM_HACKATHON || "builder-house-2027";

export const REGISTRATION_OPEN = process.env.NEXT_PUBLIC_REGISTRATION_OPEN === "true" && !!PLATFORM_URL;

/** Where "Register" goes: the platform's Builder House page once registrations open, otherwise the waitlist. */
export const REGISTER_URL = REGISTRATION_OPEN ? `${PLATFORM_URL}/hackathons/${PLATFORM_HACKATHON}` : "/#updates";
/** Where "Log in" goes: the platform's log in (then its dashboard) once registrations open, otherwise the waitlist. */
export const LOGIN_URL = REGISTRATION_OPEN ? `${PLATFORM_URL}/login` : "/#updates";
