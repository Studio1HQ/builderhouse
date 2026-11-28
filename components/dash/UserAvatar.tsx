"use client";

import { useEffect, useState } from "react";
import { Portrait } from "@/components/Sprites";

/** Preset pixel avatars: portrait (0 male / 1 female) on a coloured tile. */
export const AVATARS = [
  { v: 0, bg: "#ff7a2f" },
  { v: 1, bg: "#9b6bff" },
  { v: 0, bg: "#2fbf5b" },
  { v: 1, bg: "#ff4f96" },
  { v: 0, bg: "#1a7fe8" },
  { v: 1, bg: "#f5b700" },
];
export const CUSTOM = -1;
const KEY = "bh-avatar";
const IMG = "bh-avatar-img";
const EVT = "bh-avatar-change";

type AvatarState = { index: number; photo: string | null };

function read(): AvatarState {
  try {
    const photo = localStorage.getItem(IMG);
    const raw = localStorage.getItem(KEY) || "0";
    if (raw === "custom" && photo) return { index: CUSTOM, photo };
    const n = parseInt(raw, 10);
    return { index: isNaN(n) ? 0 : n % AVATARS.length, photo };
  } catch {
    return { index: 0, photo: null };
  }
}

/** Current avatar: a preset index, or CUSTOM with the uploaded photo. */
export function useAvatarState(): [AvatarState, { pick: (i: number) => void; setPhoto: (dataUrl: string | null) => void }] {
  const [st, setSt] = useState<AvatarState>({ index: 0, photo: null });
  useEffect(() => {
    const sync = () => setSt(read());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener("storage", sync); };
  }, []);
  const emit = () => window.dispatchEvent(new Event(EVT));
  return [st, {
    pick: (i) => { try { localStorage.setItem(KEY, i === CUSTOM ? "custom" : String(i)); } catch { /* storage unavailable */ } emit(); },
    setPhoto: (d) => {
      try {
        if (d) { localStorage.setItem(IMG, d); localStorage.setItem(KEY, "custom"); }
        else { localStorage.removeItem(IMG); if (localStorage.getItem(KEY) === "custom") localStorage.setItem(KEY, "0"); }
      } catch { /* storage full or unavailable */ }
      emit();
    },
  }];
}

/** Back-compat helper: preset index only. */
export function useAvatar(): [number, (i: number) => void] {
  const [st, act] = useAvatarState();
  return [st.index === CUSTOM ? 0 : st.index, act.pick];
}

export function AvatarTile({ index, photo, size = 40, className = "" }: { index: number; photo?: string | null; size?: number; className?: string }) {
  if (index === CUSTOM && photo) {
    return (
      <span className={`av-tile av-photo ${className}`} style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" />
      </span>
    );
  }
  const a = AVATARS[Math.max(0, index) % AVATARS.length];
  return (
    <span className={`av-tile ${className}`} style={{ width: size, height: size, background: a.bg }}>
      <Portrait v={a.v} ink="#0b0b0f" paper="#f6f1e7" className="px av-px" />
    </span>
  );
}

export default function UserAvatar({ size = 40, className = "" }: { size?: number; className?: string }) {
  const [st] = useAvatarState();
  return <AvatarTile index={st.index} photo={st.photo} size={size} className={className} />;
}
