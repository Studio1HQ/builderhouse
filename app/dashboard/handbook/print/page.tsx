"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/components/dash/Handbook";
import { HandbookBack, HandbookCover, HandbookRunHead } from "@/components/dash/HandbookCover";

const FILE = "builder-house-2027-handbook.pdf";

/**
 * Builds the handbook PDF in the browser (each A4 page rendered to an image, then assembled)
 * and downloads it straight away. No print dialog.
 * Opened in a hidden frame by the dashboard's "Download PDF" button (?export=1), or directly.
 */
async function buildPdf() {
  const [{ toCanvas }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
  if (document.fonts?.ready) await document.fonts.ready;
  await new Promise((r) => setTimeout(r, 900)); // let the pixel planets paint
  const pages = [...document.querySelectorAll<HTMLElement>(".hbp-page")];
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  for (let i = 0; i < pages.length; i++) {
    const cv = await toCanvas(pages[i], { pixelRatio: 2, cacheBust: true, backgroundColor: getComputedStyle(pages[i]).backgroundColor });
    if (i) pdf.addPage();
    pdf.addImage(cv.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, 297, undefined, "FAST");
  }
  pdf.setProperties({ title: "Builder House 2027 · The Builder Handbook", author: "Studio1", subject: "Builder House 2027 handbook" });
  pdf.save(FILE);
}

export default function HandbookPrint() {
  const [state, setState] = useState<"working" | "done" | "error">("working");
  const started = useRef(false); // build once (React runs effects twice in development)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const embedded = new URLSearchParams(window.location.search).get("export") === "1";
    document.documentElement.classList.add("hb-exporting");
    buildPdf()
      .then(() => { setState("done"); if (embedded) window.parent.postMessage({ type: "hb-pdf", ok: true }, window.location.origin); })
      .catch((e) => { console.error("handbook pdf failed", e); setState("error"); if (embedded) window.parent.postMessage({ type: "hb-pdf", ok: false }, window.location.origin); });
  }, []);
  return (
    <div className="hbp">
      <p className="hbp-note" role="status">
        {state === "working" ? "Preparing your PDF…" : state === "done" ? "Your handbook PDF has downloaded." : "Couldn't build the PDF. Refresh to try again."}
      </p>
      <section className="hbp-page hbp-dark"><HandbookCover /></section>
      {CHAPTERS.map((c, i) => (
        <section key={c.id} className="hbp-page">
          <div className="fb-page hbp-inner">
            <HandbookRunHead />
            <span className="hb-chno">Chapter {String(i + 1).padStart(2, "0")}</span>
            <h2 className="fb-h">{c.t}</h2>
            <div className="hb-body fb-body">{c.body}</div>
            <div className="fb-folio">{i + 2}</div>
          </div>
        </section>
      ))}
      <section className="hbp-page hbp-dark"><HandbookBack /></section>
    </div>
  );
}
