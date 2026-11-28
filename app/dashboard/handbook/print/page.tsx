"use client";

import { useEffect } from "react";
import { CHAPTERS } from "@/components/dash/Handbook";
import { HandbookBack, HandbookCover, HandbookRunHead } from "@/components/dash/HandbookCover";

/** Print layout of the handbook: opens the browser's print dialog → "Save as PDF". */
export default function HandbookPrint() {
  useEffect(() => {
    document.documentElement.classList.add("hb-printing");
    // give the pixel Earth canvas a moment to render before printing
    const t = window.setTimeout(() => window.print(), 900);
    return () => { window.clearTimeout(t); document.documentElement.classList.remove("hb-printing"); };
  }, []);
  return (
    <div className="hbp">
      <p className="hbp-note no-print">Your print dialog opens automatically. Choose <b>Save as PDF</b> as the destination.
        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>Print / Save as PDF</button>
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
