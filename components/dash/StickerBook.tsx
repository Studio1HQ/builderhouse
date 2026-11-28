"use client";

import { useEffect, useState } from "react";
import { STICKERS, drawSheet, drawSticker, type StickerId } from "@/lib/stickers";
import { downloadCanvas } from "@/lib/certs";

export default function StickerBook() {
  const [sheet, setSheet] = useState<string | null>(null);
  const [imgs, setImgs] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<StickerId>("astro");

  useEffect(() => {
    let alive = true;
    (async () => {
      const sh = (await drawSheet()).toDataURL("image/png");
      const out: Record<string, string> = {};
      for (const s of STICKERS) out[s.id] = (await drawSticker(s.id, 12)).toDataURL("image/png");
      if (alive) { setSheet(sh); setImgs(out); }
    })();
    return () => { alive = false; };
  }, []);

  const cur = STICKERS.find((s) => s.id === sel)!;

  return (
    <div className="stk2">
      <div className="stk2-sheet">
        {sheet ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={sheet} alt="Builder House 2027 sticker sheet" />
        ) : <span className="certc-load" />}
      </div>

      <aside className="stk-side">
        <b className="stk-title">Pick a sticker</b>
        <div className="stk2-grid" role="radiogroup" aria-label="Stickers">
          {STICKERS.map((s) => (
            <button key={s.id} type="button" role="radio" aria-checked={sel === s.id} className={sel === s.id ? "on" : ""} onClick={() => setSel(s.id)} title={s.title}>
              {imgs[s.id] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgs[s.id]} alt={s.title} />
              ) : <span className="certc-load" />}
            </button>
          ))}
        </div>
        <div className="stk2-cur">
          <b>{cur.title}</b>
          <span className="dmuted">{cur.note}</span>
        </div>
        <button type="button" className="btn btn-primary" onClick={async () => downloadCanvas(await drawSticker(sel, 24), `builder-house-2027-sticker-${sel}.png`)}>Download sticker</button>
        <button type="button" className="btn btn-glass btn-sm" onClick={async () => downloadCanvas(await drawSheet(), "builder-house-2027-sticker-sheet.png")}>Download full sheet</button>
        <span className="dsmall">Transparent, print-ready PNGs with a white die-cut border.</span>
      </aside>
    </div>
  );
}
