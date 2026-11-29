"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PixelIcon } from "@/components/Sprites";

/** Profile details as four tiles; the name can be edited in place. */
export default function DetailsCard({ name, email, team, refCode }: { name: string; email: string; team: string; refCode: string }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [shown, setShown] = useState(name);
  const [state, setState] = useState<"idle" | "saving" | "error" | "saved">("idle");
  const [msg, setMsg] = useState("");

  const save = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const v = value.replace(/\s+/g, " ").trim();
    if (v.length < 2) { setState("error"); setMsg("Enter your full name."); return; }
    setState("saving"); setMsg("");
    try {
      const r = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: v }) });
      const d = await r.json();
      if (!r.ok || !d.ok) throw new Error(d.error || "Couldn't save.");
      setShown(d.name); setEditing(false); setState("saved"); setMsg("Name updated.");
      router.refresh();
    } catch (x) {
      setState("error"); setMsg(x instanceof Error ? x.message : "Couldn't save.");
    }
  };

  return (
    <section className="dc det-card">
      <header className="dc-h"><span className="dc-t"><PixelIcon name="gear" className="dc-ico" />Details</span>
        {msg && <span className={`det-msg ${state}`} role="status">{msg}</span>}
      </header>
      <dl className="det-list">
        <div className="det-li">
          <dt>Name</dt>
          {editing ? (
            <dd>
              <form className="det-edit" onSubmit={save}>
                <input className="field" autoFocus maxLength={80} value={value} onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Escape") { setEditing(false); setValue(shown); setMsg(""); } }} aria-label="Your name" />
                <button type="submit" className="det-act det-act-primary" disabled={state === "saving"}>{state === "saving" ? "Saving…" : "Save"}</button>
                <button type="button" className="det-act" onClick={() => { setEditing(false); setValue(shown); setMsg(""); }}>Cancel</button>
              </form>
            </dd>
          ) : (
            <dd><span className="det-v">{shown || "—"}</span><button type="button" className="det-act" onClick={() => { setEditing(true); setState("idle"); setMsg(""); }}>Edit</button></dd>
          )}
        </div>
        <div className="det-li"><dt>Email</dt><dd><span className="det-v">{email || "—"}</span></dd></div>
        <div className="det-li"><dt>Team</dt><dd><span className="det-v">{team || "Not registered yet"}</span></dd></div>
        <div className="det-li"><dt>Referral code</dt><dd><span className="det-v">{refCode}</span>
          <button type="button" className="det-act" onClick={async () => { try { await navigator.clipboard.writeText(refCode); setState("saved"); setMsg("Code copied."); } catch { /* clipboard blocked */ } }}>Copy</button></dd></div>
      </dl>
    </section>
  );
}
