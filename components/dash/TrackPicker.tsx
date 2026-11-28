"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TrackGlyph, { TRACK_COLORS } from "@/components/TrackGlyph";
import { EVENT } from "@/lib/event";

/** The team's track. The leader picks it here (after registration); teammates see it read-only. */
export default function TrackPicker({ current, leader }: { current: string | null; leader: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const pick = async (name: string) => {
    if (!leader || busy || name === value) return;
    setBusy(name); setMsg("");
    try {
      const r = await fetch("/api/team/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: name }) });
      const d = await r.json();
      if (!r.ok || !d.ok) throw new Error(d.error || "Couldn't save.");
      setValue(name); setMsg(`Track set to ${name}.`); router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't save.");
    } finally { setBusy(null); }
  };
  const note = leader
    ? value ? "You can change your track until problem statements are released." : "Choose the track your team will build in. You can change it until problem statements are released."
    : value ? "Your team leader chose this track." : "Your team leader hasn't chosen a track yet.";
  return (
    <div className="trk-pick">
      <p className="dmuted" style={{ margin: 0 }}>{note}</p>
      <div className="trk-grid" role="radiogroup" aria-label="Track">
        {EVENT.domains.map((d, i) => {
          const on = value === d.name;
          return (
            <button key={d.name} type="button" role="radio" aria-checked={on} disabled={!leader || !!busy}
              className={`trk-opt${on ? " on" : ""}${busy === d.name ? " busy" : ""}`} style={{ ["--dc" as string]: TRACK_COLORS[i] }} onClick={() => pick(d.name)}>
              <TrackGlyph icon={d.icon} color={TRACK_COLORS[i]} className="trk-opt-ico" />
              <b>{d.name}</b>
            </button>
          );
        })}
      </div>
      {msg && <p className="dsmall" role="status" style={{ margin: 0 }}>{msg}</p>}
    </div>
  );
}
