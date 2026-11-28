"use client";

import { useEffect } from "react";
import { playClick, primeAudio } from "@/lib/sfx";

const SEL = "button, a.btn, [role=button], .share-btn, .sheet-opt, .auth-back";

/** Plays the UI click on every button / button-styled link, the instant it's pressed (mouse, touch or keyboard). */
export default function ClickSound() {
  useEffect(() => {
    let last = 0;
    const fire = (el: Element | null) => {
      if (!el || el.closest(".mp")) return; // the music player plays its own tick
      if ((el as HTMLButtonElement).disabled) return;
      const now = performance.now();
      if (now - last < 120) return; // one press → one click
      last = now;
      playClick(true);
    };
    const onDown = (e: PointerEvent) => { primeAudio(); if (e.button === 0) fire((e.target as Element | null)?.closest?.(SEL) ?? null); };
    const onKey = (e: KeyboardEvent) => {
      primeAudio();
      if (e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
      const t = e.target as Element | null;
      if (t?.matches?.(SEL)) fire(t);
      // Enter inside a form field submits the form: click for its submit button
      else if (e.key === "Enter" && t?.matches?.("input:not([type=checkbox]):not([type=radio])")) fire((t as HTMLInputElement).form?.querySelector("[type=submit]") ?? null);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    return () => { document.removeEventListener("pointerdown", onDown, true); document.removeEventListener("keydown", onKey, true); };
  }, []);
  return null;
}
