"use client";

import { useEffect, useRef, useState } from "react";
import { AVATARS, AvatarTile, CUSTOM, useAvatarState } from "@/components/dash/UserAvatar";

export const PIXEL_PROMPT =
  "Turn the person in the attached photo into a pixel-art portrait avatar. Head and shoulders, front-facing, centred. " +
  "Draw it on a 32×32 pixel grid, upscaled with crisp hard edges (no anti-aliasing, no blur). " +
  "Use a limited palette of 8–12 colours, a bold dark navy outline, flat shading with one soft highlight, in the style of a retro 16-bit game character portrait. " +
  "Keep their hairstyle, skin tone, facial hair, glasses and clothing colours recognisable. " +
  "Plain solid background in orange #FF7A2F. Square 1:1, no text, no border.";

/** Crop to a centred square and return a PNG data URL. `pixel` makes it 32×32 pixel art. */
/** Pass photo window aspect (274 × 200 on the card). The saved photo uses exactly this frame. */
const FW = 548, FH = 400;
type Frame = { mode: "fill" | "fit"; zoom: number; x: number; y: number }; // x/y: pan, -1..1
const FRAME0: Frame = { mode: "fill", zoom: 1, x: 0, y: 0 };

function loadImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => { res(i); URL.revokeObjectURL(url); }; i.onerror = rej; i.src = url; });
}

/** Draws the photo into the pass frame. "fill" covers the window; "fit" shows the whole photo on a soft backdrop. */
function renderFrame(img: HTMLImageElement, f: Frame, pixel: boolean): string {
  const out = document.createElement("canvas");
  out.width = FW; out.height = FH;
  const o = out.getContext("2d")!;
  const base = f.mode === "fill" ? Math.max(FW / img.width, FH / img.height) : Math.min(FW / img.width, FH / img.height);
  const sc = base * f.zoom;
  const dw = img.width * sc, dh = img.height * sc;
  const dx = (FW - dw) / 2 + f.x * Math.abs(FW - dw) / 2, dy = (FH - dh) / 2 + f.y * Math.abs(FH - dh) / 2;
  if (f.mode === "fit") { // backdrop: the photo itself, blurred and dimmed, so edges never look empty
    o.filter = "blur(18px) brightness(0.6)";
    const cs = Math.max(FW / img.width, FH / img.height);
    o.drawImage(img, (FW - img.width * cs) / 2, (FH - img.height * cs) / 2, img.width * cs, img.height * cs);
    o.filter = "none";
  }
  o.imageSmoothingQuality = "high";
  o.drawImage(img, dx, dy, dw, dh);
  if (pixel) {
    const GW = 64, GH = Math.round((64 * FH) / FW);
    const small = document.createElement("canvas");
    small.width = GW; small.height = GH;
    const sg = small.getContext("2d")!;
    sg.drawImage(out, 0, 0, GW, GH);
    const d = sg.getImageData(0, 0, GW, GH);
    for (let i = 0; i < d.data.length; i += 4) for (let c = 0; c < 3; c++) d.data[i + c] = Math.round(d.data[i + c] / 32) * 32;
    sg.putImageData(d, 0, 0);
    o.clearRect(0, 0, FW, FH);
    o.imageSmoothingEnabled = false;
    o.drawImage(small, 0, 0, GW, GH, 0, 0, FW, FH);
  }
  return out.toDataURL("image/png");
}

export default function AvatarPicker() {
  const [st, act] = useAvatarState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [pixel, setPixel] = useState(true);
  const [frame, setFrame] = useState<Frame>(FRAME0);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const drag = useRef<{ x: number; y: number; f: Frame } | null>(null);

  useEffect(() => { if (img) setPreview(renderFrame(img, frame, pixel)); }, [img, frame, pixel]);

  const load = async (f: File) => {
    if (!f.type.startsWith("image/")) { setNote("Choose an image file."); return; }
    if (f.size > 8 * 1024 * 1024) { setNote("Image must be under 8 MB."); return; }
    setNote("Drag to position, zoom to frame it, then save.");
    setFrame(FRAME0);
    setImg(await loadImage(f));
  };
  // keep a server copy (Neon Object Storage) so the photo follows the account across devices
  const saveToServer = async (dataUrl: string) => {
    try {
      const r = await fetch("/api/avatar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: dataUrl }) });
      const d = await r.json();
      setNote(r.ok && d.ok ? "Photo saved to your crew pass and your account." : d.error || "Saved on this device only.");
    } catch { setNote("Saved on this device only."); }
  };
  // restore the account photo on a new device
  useEffect(() => {
    if (st.photo) return;
    let alive = true;
    fetch("/api/avatar").then((r) => (r.ok ? r.json() : null)).then(async (d) => {
      if (!alive || !d?.url) return;
      const blob = await (await fetch(d.url)).blob();
      const fr = new FileReader();
      fr.onload = () => { if (alive && typeof fr.result === "string") act.setPhoto(fr.result); };
      fr.readAsDataURL(blob);
    }).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const clamp = (v: number) => Math.max(-1, Math.min(1, v));
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => { if (!img) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, f: frame }; };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current; if (!d) return;
    const r = e.currentTarget.getBoundingClientRect();
    setFrame({ ...d.f, x: clamp(d.f.x + ((e.clientX - d.x) / r.width) * 2), y: clamp(d.f.y + ((e.clientY - d.y) / r.height) * 2) });
  };
  const onUp = () => { drag.current = null; };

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
        <div className={`avp-prev avp-frame ${img ? "is-editing" : ""}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          aria-label={img ? "Drag to position the photo" : undefined}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Preview" className={pixel ? "is-pixel" : ""} draggable={false} />
          ) : st.index === CUSTOM && st.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={st.photo} alt="Current photo" />
          ) : (
            <span>No photo</span>
          )}
        </div>
        <div className="avp-actions">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) load(f); e.target.value = ""; }} />
          <button type="button" className="btn btn-glass btn-sm" onClick={() => fileRef.current?.click()}>{img ? "Choose another" : "Upload photo"}</button>
          {img && (
            <div className="avp-fit">
              <div className="avp-seg" role="radiogroup" aria-label="Framing">
                <button type="button" role="radio" aria-checked={frame.mode === "fill"} className={frame.mode === "fill" ? "on" : ""} onClick={() => setFrame({ ...FRAME0, mode: "fill" })}>Fill window</button>
                <button type="button" role="radio" aria-checked={frame.mode === "fit"} className={frame.mode === "fit" ? "on" : ""} onClick={() => setFrame({ ...FRAME0, mode: "fit" })}>Fit whole photo</button>
              </div>
              <label className="avp-zoom"><span>Zoom</span>
                <input type="range" min={1} max={3} step={0.01} value={frame.zoom} onChange={(e) => setFrame({ ...frame, zoom: parseFloat(e.target.value) })} />
              </label>
              <button type="button" className="dlink" onClick={() => setFrame({ ...FRAME0, mode: frame.mode })}>Reset</button>
            </div>
          )}
          <label className="avp-toggle">
            <input type="checkbox" checked={pixel} onChange={(e) => setPixel(e.target.checked)} />
            <i aria-hidden="true" />Pixelate
          </label>
          <div className="avp-row">
            <button type="button" className="btn btn-primary btn-sm" disabled={!preview} onClick={() => { if (preview) { act.setPhoto(preview); setNote("Saving your photo…"); void saveToServer(preview); setPreview(null); setImg(null); } }}>Use this photo</button>
            {st.photo && <button type="button" className="dlink" onClick={() => { act.setPhoto(null); setNote("Photo removed."); fetch("/api/avatar", { method: "DELETE" }).catch(() => {}); }}>Remove photo</button>}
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
