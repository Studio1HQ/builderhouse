// Renders the social media kit to ./socials at exact sizes using a local Chrome (no extra packages).
//   1. SOCIALS_KIT=1 npx next dev -p 3400      (or build + start with SOCIALS_KIT=1)
//   2. node scripts/render-socials.mjs [baseUrl]
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.argv[2] || "http://localhost:3400";
const CHROME = process.env.CHROME_PATH || (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");
const KIT = {
  post: [1080, 1080, "instagram-post-builder-house.png"],
  story: [1080, 1920, "instagram-story-builder-house.png"],
  landscape: [1200, 675, "x-linkedin-post-builder-house.png"],
  "x-header": [1500, 500, "x-header.png"],
  "linkedin-banner": [1584, 396, "linkedin-banner.png"],
  moon: [1080, 1080, "instagram-post-see-you-in-kolkata.png"],
  earth: [1080, 1080, "instagram-post-build-something-real.png"],
  "moon-story": [1080, 1920, "instagram-story-see-you-in-kolkata.png"],
  "earth-story": [1080, 1920, "instagram-story-build-something-real.png"],
  jupiter: [1080, 1080, "instagram-post-think-big.png"],
  saturn: [1080, 1080, "instagram-post-bring-your-team.png"],
  mars: [1080, 1080, "instagram-post-ship-it.png"],
  neptune: [1080, 1080, "instagram-post-stay-tuned.png"],
  venus: [1080, 1080, "instagram-post-registrations-open-soon.png"],
  "email-banner": [1200, 440, "../public/email/banner.png"],
  "waitlist-post": [1080, 1080, "instagram-post-join-the-waitlist.png"],
  "waitlist-portrait": [1080, 1350, "instagram-portrait-join-the-waitlist.png"],
  "waitlist-story": [1080, 1920, "instagram-story-join-the-waitlist.png"],
  "community-post": [1080, 1080, "instagram-post-community-partners.png"],
  "community-portrait": [1080, 1350, "instagram-portrait-community-partners.png"],
  "community-story": [1080, 1920, "instagram-story-community-partners.png"],
  "community-landscape": [1920, 1080, "landscape-poster-community-partners.png"],
  "teaser-post": [1080, 1080, "instagram-post-teaser.png"],
  "teaser-portrait": [1080, 1350, "instagram-portrait-teaser.png"],
  "teaser-story": [1080, 1920, "instagram-story-teaser.png"],
  "teaser-landscape": [1920, 1080, "landscape-poster-teaser.png"],
  "teaser2-post": [1080, 1080, "instagram-post-teaser-2.png"],
  "teaser2-portrait": [1080, 1350, "instagram-portrait-teaser-2.png"],
  "teaser2-story": [1080, 1920, "instagram-story-teaser-2.png"],
  "teaser2-landscape": [1920, 1080, "landscape-poster-teaser-2.png"],
  "soon-post": [1080, 1080, "instagram-post-coming-soon.png"],
  "soon-portrait": [1080, 1350, "instagram-portrait-coming-soon.png"],
  "soon-story": [1080, 1920, "instagram-story-coming-soon.png"],
  "waitlist-landscape": [1920, 1080, "landscape-poster-join-the-waitlist.png"],
  "soon-landscape": [1920, 1080, "landscape-poster-coming-soon.png"],
  "partners-post": [1080, 1080, "instagram-post-call-for-partners.png"],
  "partners-portrait": [1080, 1350, "instagram-portrait-call-for-partners.png"],
  "partners-story": [1080, 1920, "instagram-story-call-for-partners.png"],
  "partners-landscape": [1920, 1080, "landscape-poster-call-for-partners.png"],
};
// optional: only render formats whose name starts with this (e.g. "waitlist")
const ONLY = process.argv[3];
// optional: pixel density. 2 gives 4K (a 1920 x 1080 poster becomes 3840 x 2160), 4 gives 8K. Larger sizes go in their own folder.
const SCALE = Number(process.argv[4] || 1);
const OUT = join(process.cwd(), "socials", SCALE === 1 ? "" : SCALE === 2 ? "4k" : SCALE === 4 ? "8k" : `${SCALE}x`);
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=9350", `--user-data-dir=${mkdtempSync(join(tmpdir(), "bh-socials-"))}`, "about:blank"], { stdio: "ignore" });
let targets;
for (let i = 0; i < 60; i++) { try { targets = await (await fetch("http://127.0.0.1:9350/json")).json(); break; } catch { await sleep(250); } }
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send("Page.enable"); await send("Runtime.enable");

for (const [format, [w, h, file]] of Object.entries(KIT)) {
  if (ONLY && !format.startsWith(ONLY)) continue;
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: SCALE, mobile: false });
  await send("Page.navigate", { url: `${BASE}/socials-kit/${format}` });
  for (let i = 0; i < 80; i++) { await sleep(250); if (await ev("document.readyState === 'complete' && !!document.querySelector('.sx')")) break; }
  await ev("document.fonts.ready.then(() => true)");
  await sleep(2500); // let the canvases render
  await ev("Promise.all([...document.images].map((i) => i.decode().catch(() => 0))).then(() => true)"); // large pictures must be fully decoded
  await ev("document.querySelectorAll('nextjs-portal').forEach((n) => n.remove())"); // dev-mode badge must not end up in the image
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  writeFileSync(join(OUT, file), Buffer.from(shot.result.data, "base64"));
  console.log("✓", file);
}
ws.close(); proc.kill();
