// Server-only release gates. Locked content is never sent to the browser before
// its date, so it can't be found by inspecting the page. Set dates via env, e.g.
// RELEASE_RESOURCES=2027-01-10T09:00:00+05:30. Unset = locked.
import "server-only";

export type ReleaseKey = "resources" | "problems" | "credits" | "submissions";

const ENV: Record<ReleaseKey, string | undefined> = {
  resources: process.env.RELEASE_RESOURCES,
  problems: process.env.RELEASE_PROBLEMS,
  credits: process.env.RELEASE_CREDITS,
  submissions: process.env.RELEASE_SUBMISSIONS,
};

export function isReleased(key: ReleaseKey, now = Date.now()) {
  const v = ENV[key];
  if (!v) return false;
  const t = Date.parse(v);
  return Number.isFinite(t) && now >= t;
}

export function releaseLabel(key: ReleaseKey) {
  const v = ENV[key];
  const t = v ? Date.parse(v) : NaN;
  return Number.isFinite(t) ? new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Coming soon";
}
