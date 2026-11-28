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
};
const OUT = join(process.cwd(), "socials");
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
const ev = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true })).result?.result?.value;
await send("Page.enable"); await send("Runtime.enable");

for (const [format, [w, h, file]] of Object.entries(KIT)) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: `${BASE}/socials-kit/${format}` });
  for (let i = 0; i < 80; i++) { await sleep(250); if (await ev("document.readyState === 'complete' && !!document.querySelector('.sx')")) break; }
  await ev("document.fonts.ready.then(() => true)");
  await sleep(2500); // let the canvases render
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  writeFileSync(join(OUT, file), Buffer.from(shot.result.data, "base64"));
  console.log("✓", file);
}
ws.close(); proc.kill();
