"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TrackGlyph, { TRACK_COLORS } from "@/components/TrackGlyph";
import { ReqStar } from "@/components/TeamSignup";
import { EVENT } from "@/lib/event";

type Values = {
  track: string; title: string; tagline: string; description: string;
  repo_url: string; demo_url: string; video_url: string; deck_url: string; docs_url: string;
};
const EMPTY: Values = { track: "", title: "", tagline: "", description: "", repo_url: "", demo_url: "", video_url: "", deck_url: "", docs_url: "" };

/**
 * Project submission: track (chosen here, on hackathon day), the idea, what was built and links.
 * Locked until submissions open; only the team leader can submit, and can edit until the deadline.
 */
export default function SubmitForm({ initial, open, leader, team, updatedAt }: {
  initial: Partial<Values> | null; open: boolean; leader: boolean; team: string | null; updatedAt: string | null;
}) {
  const router = useRouter();
  const [v, setV] = useState<Values>({ ...EMPTY, ...Object.fromEntries(Object.entries(initial ?? {}).map(([k, x]) => [k, x ?? ""])) });
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [msg, setMsg] = useState("");
  const editable = open && leader && !!team;
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV({ ...v, [k]: e.target.value }); if (state !== "saving") setState("idle"); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editable) return;
    if (!v.track) { setState("error"); setMsg("Choose your track."); return; }
    if (!(e.currentTarget as HTMLFormElement).reportValidity()) return;
    setState("saving"); setMsg("");
    try {
      const r = await fetch("/api/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const d = await r.json();
      if (!r.ok || !d.ok) throw new Error(d.error || "Couldn't save.");
      setState("saved"); setMsg(initial ? "Submission updated." : "Project submitted. You can edit it until the deadline.");
      router.refresh();
    } catch (x) {
      setState("error"); setMsg(x instanceof Error ? x.message : "Couldn't save.");
    }
  };

  const note = !team ? "Register a team to submit a project."
    : !open ? "Submissions open on hackathon day, once problem statements are released. You can preview the form now."
    : !leader ? "Only your team leader can submit. You can see what's been submitted here."
    : initial ? "You've submitted. Edit anything below and save again until the deadline." : "Choose your track, then tell us what you're building.";

  return (
    <form className="dform sub-form" onSubmit={submit} aria-disabled={!editable}>
      <p className="dmuted sub-note">{note}{updatedAt && <span> Last saved {new Date(updatedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })}.</span>}</p>
      <fieldset disabled={!editable} className="sub-fs">
        <div className="sub-sec">
          <span className="f-l">Track <ReqStar /></span>
          <div className="trk-grid" role="radiogroup" aria-label="Track">
            {EVENT.domains.map((d, i) => {
              const on = v.track === d.name;
              return (
                <button key={d.name} type="button" role="radio" aria-checked={on} className={`trk-opt${on ? " on" : ""}`}
                  style={{ ["--dc" as string]: TRACK_COLORS[i] }} onClick={() => { setV({ ...v, track: d.name }); setState("idle"); }}>
                  <TrackGlyph icon={d.icon} color={TRACK_COLORS[i]} className="trk-opt-ico" />
                  <b>{d.name}</b>
                </button>
              );
            })}
          </div>
        </div>

        <div className="dform-grid">
          <label className="f"><span className="f-l">Project name <ReqStar /></span><input className="field" required minLength={2} maxLength={80} value={v.title} onChange={set("title")} placeholder="Your project's name" /></label>
          <label className="f"><span className="f-l">The idea in one line <ReqStar /></span><input className="field" required minLength={10} maxLength={140} value={v.tagline} onChange={set("tagline")} placeholder="Who it's for and what it does" /></label>
          <label className="f span2"><span className="f-l">What are you building? <ReqStar /></span>
            <textarea className="field" required minLength={40} maxLength={4000} rows={6} value={v.description} onChange={set("description")} placeholder="The problem, your solution, how it works and what's next." />
            <span className="sub-count">{v.description.length} / 4000</span>
          </label>
          <label className="f span2"><span className="f-l">Repository <ReqStar /></span><input className="field" type="url" required value={v.repo_url} onChange={set("repo_url")} placeholder="https://github.com/your-team/project" /></label>
          <label className="f"><span className="f-l">Live demo <span className="f-opt">Optional</span></span><input className="field" type="url" value={v.demo_url} onChange={set("demo_url")} placeholder="https://…" /></label>
          <label className="f"><span className="f-l">Demo video, up to 3 min <span className="f-opt">Optional</span></span><input className="field" type="url" value={v.video_url} onChange={set("video_url")} placeholder="YouTube or Loom link" /></label>
          <label className="f"><span className="f-l">Pitch deck <span className="f-opt">Optional</span></span><input className="field" type="url" value={v.deck_url} onChange={set("deck_url")} placeholder="Link to slides" /></label>
          <label className="f"><span className="f-l">Documentation <span className="f-opt">Optional</span></span><input className="field" type="url" value={v.docs_url} onChange={set("docs_url")} placeholder="README, Notion or docs site" /></label>
        </div>
      </fieldset>
      <div className="dform-foot">
        <span className={`dsmall sub-msg ${state}`} role="status">{msg || <><ReqStar /> Required. Only the team leader can submit; you can edit until the deadline.</>}</span>
        <button className="btn btn-primary" type="submit" disabled={!editable || state === "saving"}>
          {state === "saving" ? "Saving…" : initial ? "Save changes" : "Submit project"}
        </button>
      </div>
    </form>
  );
}
