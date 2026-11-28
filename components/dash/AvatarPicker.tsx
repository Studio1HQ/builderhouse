"use client";

import { useRef, useState } from "react";
import { AVATARS, AvatarTile, CUSTOM, useAvatarState } from "@/components/dash/UserAvatar";

export const PIXEL_PROMPT =
  "Turn the person in the attached photo into a pixel-art portrait avatar. Head and shoulders, front-facing, centred. " +
  "Draw it on a 32×32 pixel grid, upscaled with crisp hard edges (no anti-aliasing, no blur). " +
  "Use a limited palette of 8–12 colours, a bold dark navy outline, flat shading with one soft highlight, in the style of a retro 16-bit game character portrait. " +
  "Keep their hairstyle, skin tone, facial hair, glasses and clothing colours recognisable. " +
  "Plain solid background in orange #FF7A2F. Square 1:1, no text, no border.";

/** Crop to a centred square and return a PNG data URL. `pixel` makes it 32×32 pixel art. */
async function processImage(file: File, pixel: boolean): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
  const OUT = 256;
  const out = document.createElement("canvas");
  out.width = OUT; out.height = OUT;
  const o = out.getContext("2d")!;
  if (pixel) {
    const G = 32;
    const small = document.createElement("canvas");
    small.width = G; small.height = G;
    const s = small.getContext("2d")!;
    s.drawImage(img, sx, sy, side, side, 0, 0, G, G);
    // posterize to a tighter palette for a cleaner pixel look
    const d = s.getImageData(0, 0, G, G);
    for (let i = 0; i < d.data.length; i += 4) for (let c = 0; c < 3; c++) d.data[i + c] = Math.round(d.data[i + c] / 32) * 32;
    s.putImageData(d, 0, 0);
    o.imageSmoothingEnabled = false;
    o.drawImage(small, 0, 0, G, G, 0, 0, OUT, OUT);
  } else {
    o.imageSmoothingQuality = "high";
    o.drawImage(img, sx, sy, side, side, 0, 0, OUT, OUT);
  }
  URL.revokeObjectURL(url);
  return out.toDataURL("image/png");
}

export default function AvatarPicker() {
  const [st, act] = useAvatarState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pixel, setPixel] = useState(true);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const load = async (f: File, px: boolean) => {
    if (!f.type.startsWith("image/")) { setNote("Choose an image file."); return; }
    if (f.size > 8 * 1024 * 1024) { setNote("Image must be under 8 MB."); return; }
    setNote("");
    setPreview(await processImage(f, px));
  };

  const copyPrompt = async () => {
    try { await navigator.clipboard.writeText(PIXEL_PROMPT); setNote("Prompt copied. Paste it into your AI image tool with your photo."); }
    catch { setNote("Couldn't copy automatically. Select the prompt text instead."); }
  };

  return (
    <div className="avp">
      <span className="avp-label">Presets</span>
      <div className="avpick" role="radiogroup" aria-label="Choose an avatar">
        {AVATARS.map((_, i) => (
          <button key={i} type="button" role="radio" aria-checked={st.index === i} className={st.index === i ? "on" : ""} onClick={() => act.pick(i)} aria-label={`Avatar ${i + 1}`}>
            <AvatarTile index={i} size={72} />
          </button>
        ))}
      </div>

      <span className="avp-label">Your own photo</span>
      <div className="avp-upload">
        <div className="avp-prev">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Preview" className={pixel ? "is-pixel" : ""} />
          ) : st.index === CUSTOM && st.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={st.photo} alt="Current photo" />
          ) : (
            <span>No photo</span>
          )}
        </div>
        <div className="avp-actions">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); load(f, pixel); } e.target.value = ""; }} />
          <button type="button" className="btn btn-glass btn-sm" onClick={() => fileRef.current?.click()}>Upload photo</button>
          <label className="avp-toggle">
            <input type="checkbox" checked={pixel} onChange={(e) => { setPixel(e.target.checked); if (file) load(file, e.target.checked); }} />
            <i aria-hidden="true" />Pixelate
          </label>
          <div className="avp-row">
            <button type="button" className="btn btn-primary btn-sm" disabled={!preview} onClick={() => { if (preview) { act.setPhoto(preview); setNote("Photo saved as your avatar."); setPreview(null); setFile(null); } }}>Use this photo</button>
            {st.photo && <button type="button" className="dlink" onClick={() => { act.setPhoto(null); setNote("Photo removed."); }}>Remove photo</button>}
          </div>
        </div>
      </div>

      <div className="avp-prompt">
        <div className="avp-prompt-h">
          <b>Want a better pixel portrait?</b>
          <button type="button" className="btn btn-glass btn-sm" onClick={copyPrompt}>Copy prompt</button>
        </div>
        <p>Copy our prompt, paste it into any AI image tool with your photo, then upload the pixel portrait here.</p>
      </div>
      <span className="share-note" role="status">{note}</span>
    </div>
  );
}
