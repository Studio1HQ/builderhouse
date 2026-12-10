"use client";

import { useEffect } from "react";

/**
 * Records a referral visit when someone lands with ?ref=CODE (once per browser per code).
 * Then takes `ref` out of the address bar: a code starts with the referrer's first name, and
 * Google Analytics reads the page URL only once gtag.js has loaded, after this has run, so the
 * name never reaches GA. The code itself stays in localStorage (bh-ref) for the sign-up forms.
 */
export default function RefTracker() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("ref");
    if (code === null) return;
    params.delete("ref");
    const rest = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${rest ? `?${rest}` : ""}${window.location.hash}`);
    if (!/^[A-Za-z0-9-]{3,24}$/.test(code)) return;
    const up = code.toUpperCase();
    try {
      localStorage.setItem("bh-ref", up);
      if (localStorage.getItem(`bh-ref-seen-${up}`)) return;
      localStorage.setItem(`bh-ref-seen-${up}`, "1");
    } catch { /* storage unavailable */ }
    fetch("/api/referral", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: up, event: "visit" }) }).catch(() => {});
  }, []);
  return null;
}
