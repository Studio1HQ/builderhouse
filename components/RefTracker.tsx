"use client";

import { useEffect } from "react";

/** Records a referral visit when someone lands with ?ref=CODE (once per browser per code). */
export default function RefTracker() {
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref");
    if (!code || !/^[A-Za-z0-9-]{3,24}$/.test(code)) return;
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
