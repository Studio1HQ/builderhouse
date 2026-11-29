"use client";

import { useEffect, useState } from "react";
import CrewPass, { PASS_THEMES, barcode, type PassTheme } from "@/components/CrewPass";
import ShareSheet from "@/components/dash/ShareSheet";
import { logoRects } from "@/components/PixelLogo";
import { studio1Lockup } from "@/lib/brand";
import { portraitMap } from "@/components/Sprites";
import { AVATARS, CUSTOM, useAvatarState } from "@/components/dash/UserAvatar";



/** Draws the crew pass onto a canvas at 2x and returns a PNG blob. */
type PassInfo = { team: string; theme: PassTheme };
async function makePass(name: string, avatarIndex: number, photo: string | null = null, info: PassInfo = { team: "", theme: PASS_THEMES[0] }): Promise<Blob | null> {
  const a = AVATARS[avatarIndex % AVATARS.length];
  const K = 2; // scale
  const W = 300 * K, H = 400 * K;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  if (document.fonts?.ready) await document.fonts.ready;
  const family = getComputedStyle(document.body).fontFamily;
  const font = (w: number, px: number) => `${w} ${px * K}px ${family}`;
  const th = info.theme, ink = th.ink;

  // card
  g.fillStyle = ink; g.fillRect(0, 0, W, H);
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, th.a); grad.addColorStop(1, th.b);
  g.fillStyle = grad; g.fillRect(3 * K, 3 * K, W - 6 * K, H - 6 * K);
  const pad = 13 * K;

  // top bar + logo
  g.fillStyle = ink; g.fillRect(pad, pad, W - pad * 2, 26 * K);
  const L = logoRects("inline", true);
  const ls = (13 * K) / L.H;
  g.fillStyle = th.bar;
  L.rects.forEach((r) => g.fillRect(pad + 10 * K + r.x * ls, pad + 6.5 * K + r.y * ls, r.w * ls + 0.5, ls + 0.5));
  g.font = font(800, 10); g.textAlign = "right"; g.textBaseline = "middle"; g.fillStyle = th.bar;
  g.fillText("CREW PASS", W - pad - 10 * K, pad + 13 * K);
  g.textAlign = "left";
  g.font = font(700, 10); g.textAlign = "right"; g.textBaseline = "middle";
  

  // art window + portrait
  const ax = pad, ay = pad + 34 * K, aw = W - pad * 2, ah = 200 * K;
  g.fillStyle = ink; g.fillRect(ax, ay, aw, ah);
  g.fillStyle = a.bg; g.fillRect(ax + 3 * K, ay + 3 * K, aw - 6 * K, ah - 6 * K);
  if (photo) {
    const im = await new Promise<HTMLImageElement | null>((res) => { const x = new Image(); x.onload = () => res(x); x.onerror = () => res(null); x.src = photo; });
    if (im) { g.imageSmoothingEnabled = false; g.drawImage(im, ax + 3 * K, ay + 3 * K, aw - 6 * K, ah - 6 * K); }
  }
  if (!photo) {
    const map = portraitMap(a.v);
    const ps = Math.floor((168 * K) / map[0].length);
    const px0 = ax + (aw - map[0].length * ps) / 2, py0 = ay + ah - 3 * K - map.length * ps;
    map.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === ".") return;
      g.fillStyle = ch === "K" ? "#0c0c0c" : "#f6f1e7";
      g.fillRect(px0 + x * ps, py0 + y * ps, ps, ps);
    }));
  }

  // meta + name
  g.fillStyle = ink; g.textBaseline = "alphabetic";
  g.font = font(700, 10); g.textAlign = "left";
  g.font = font(800, 30);
  g.fillText(name, pad, ay + ah + 38 * K, W - pad * 2);
  // team name under the holder's name
  g.font = font(600, 16); g.globalAlpha = info.team ? 0.85 : 0.55;
  g.fillText(info.team || "Team not registered", pad, ay + ah + 62 * K, W - pad * 2);
  g.globalAlpha = 1;

  // footer: Studio1 mark + name, barcode, 2027 badge
  const fy = H - pad - 30 * K;
  const lk = await studio1Lockup(ink, ink);
  const lc = (18 * K) / lk.H;
  lk.cells.forEach((cc, j) => { if (cc) { g.fillStyle = cc; g.fillRect(pad + (j % lk.W) * lc, fy + 6 * K + Math.floor(j / lk.W) * lc, Math.ceil(lc), Math.ceil(lc)); } });
  // barcode (derived from name + team) with the "CREW PASS" caption
  const bars = barcode(`${name}|${info.team}`);
  const units = bars.reduce((n, b) => n + b.w + b.gap, 0);
  const bw = 104 * K, unit = bw / units, bx0 = W - pad - bw;
  g.fillStyle = ink;
  let bx = bx0;
  for (const b of bars) { g.fillRect(Math.round(bx), fy + 6 * K, Math.max(1, Math.round(b.w * unit)), 18 * K); bx += (b.w + b.gap) * unit; }


  return new Promise((res) => c.toBlob(res, "image/png"));
}

const fileName = (name: string) => `builder-house-crew-pass-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;

async function downloadPass(name: string, avatarIndex: number, photo: string | null = null, info?: PassInfo) {
  const blob = await makePass(name, avatarIndex, photo, info);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName(name);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Crew pass using the chosen avatar/photo, with download + share sheet (shares the referral link). */
export default function MyPass({ name, refCode, team }: { name: string; refCode: string; team: string }) {
  const [themeId, setThemeId] = useState<string>(PASS_THEMES[0].id);
  useEffect(() => { try { const t = localStorage.getItem("bh-pass-theme"); if (t && PASS_THEMES.some((x) => x.id === t)) setThemeId(t); } catch { /* storage unavailable */ } }, []);
  const theme = PASS_THEMES.find((x) => x.id === themeId) ?? PASS_THEMES[0];
  const pickTheme = (id: string) => { setThemeId(id); try { localStorage.setItem("bh-pass-theme", id); } catch { /* storage unavailable */ } };
  const info = { team, theme };
  const [st] = useAvatarState();
  const i = st.index === CUSTOM ? 0 : st.index;
  const photo = st.index === CUSTOM ? st.photo : null;
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const a = AVATARS[i];
  const [site, setSite] = useState("");
  useEffect(() => setSite(window.location.origin), []);

  const link = `${site}/?ref=${refCode}`;
  const text = "I'm on the crew for Builder House 2027, a hackathon by Studio1. Join me:";
  const enc = encodeURIComponent;

  const nativeShare = async () => {
    setNote("");
    const blob = await makePass(name, i, photo, info);
    if (!blob) return;
    const file = new File([blob], fileName(name), { type: "image/png" });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file], title: "My Builder House crew pass", text: `${text} ${link}` }); } catch { /* cancelled */ }
    } else {
      await downloadPass(name, i, photo, info);
      setNote("Pass saved. Attach it to your post.");
    }
  };
  const instagram = async () => {
    await downloadPass(name, i, photo, info);
    try { await navigator.clipboard.writeText(`${text} ${link}`); } catch { /* ignore */ }
    setNote("Pass saved and caption copied. Post it to your Instagram story.");
    window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setNote("Referral link copied."); } catch { setNote("Couldn't copy. Copy it from your referral card."); }
  };

  return (
    <div className="mypass">
      <CrewPass name={name} team={team} avatar={a.v} bg={a.bg} photo={photo} theme={theme} />
      <div className="pass-themes" role="radiogroup" aria-label="Pass colour">
        {PASS_THEMES.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={t.id === theme.id} aria-label={t.name} title={t.name}
            className={`pass-sw ${t.id === theme.id ? "on" : ""}`} style={{ background: `linear-gradient(180deg, ${t.a}, ${t.b})` }}
            onClick={() => pickTheme(t.id)} />
        ))}
      </div>
      <div className="mypass-btns">
        <button
          type="button" className="btn btn-primary btn-sm" disabled={busy}
          onClick={async () => { setBusy(true); setNote(""); try { await downloadPass(name, i, photo, info); setNote("Pass downloaded."); } catch { setNote("Couldn't create the pass image. Please try again."); } finally { setBusy(false); } }}
        >
          {busy ? "Preparing…" : "Download pass"}
        </button>
        <button type="button" className="btn btn-glass btn-sm" onClick={() => { setNote(""); setOpen(true); }}>Share image</button>
      </div>
      <ShareSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Share your crew pass"
        note={note}
        targets={[
          { label: "X", tone: "#0f1419", href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(link)}` },
          { label: "LinkedIn", tone: "#0a66c2", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(link)}` },
          { label: "WhatsApp", tone: "#25d366", href: `https://wa.me/?text=${enc(`${text} ${link}`)}` },
          { label: "Telegram", tone: "#229ed9", href: `https://t.me/share/url?url=${enc(link)}&text=${enc(text)}` },
          { label: "Facebook", tone: "#1877f2", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(link)}` },
          { label: "Instagram", tone: "#e1306c", onClick: instagram },
          { label: "More apps", tone: "#7a45ee", onClick: nativeShare },
          { label: "Copy link", tone: "#2fbf5b", onClick: copy },
        ]}
      />
    </div>
  );
}
