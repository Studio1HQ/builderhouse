"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/dash/ui";

const KEY = "bh-settings";
type S = { display: string; github: string; linkedin: string; tshirt: string; diet: string; emailUpdates: boolean; teamAlerts: boolean; roundReminders: boolean };

export default function SettingsForm({ name, email }: { name: string; email: string }) {
  const [s, setS] = useState<S>({ display: name, github: "", linkedin: "", tshirt: "M", diet: "None", emailUpdates: true, teamAlerts: true, roundReminders: true });
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { const v = localStorage.getItem(KEY); if (v) setS((p) => ({ ...p, ...JSON.parse(v) })); } catch { /* storage unavailable */ } }, []);
  const up = <K extends keyof S>(k: K, v: S[K]) => { setS((p) => ({ ...p, [k]: v })); setSaved(false); };
  const save = (e: React.FormEvent) => { e.preventDefault(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } setSaved(true); };

  const Toggle = ({ k, label, hint }: { k: "emailUpdates" | "teamAlerts" | "roundReminders"; label: string; hint: string }) => (
    <label className="tgl">
      <span><b>{label}</b><small>{hint}</small></span>
      <input type="checkbox" checked={s[k]} onChange={(e) => up(k, e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );

  return (
    <form className="dstack" onSubmit={save}>
      <Card title="Personal" icon="user">
        <div className="dform-grid">
          <label className="f"><span className="f-l">Display name</span><input className="field" value={s.display} onChange={(e) => up("display", e.target.value)} /></label>
          <label className="f"><span className="f-l">Email</span><input className="field" value={email} disabled /></label>
          <label className="f"><span className="f-l">GitHub</span><input className="field" placeholder="github.com/you" value={s.github} onChange={(e) => up("github", e.target.value)} /></label>
          <label className="f"><span className="f-l">LinkedIn</span><input className="field" placeholder="linkedin.com/in/you" value={s.linkedin} onChange={(e) => up("linkedin", e.target.value)} /></label>
          <label className="f"><span className="f-l">T-shirt size</span>
            <select className="field" value={s.tshirt} onChange={(e) => up("tshirt", e.target.value)}>{["XS", "S", "M", "L", "XL", "XXL"].map((x) => <option key={x}>{x}</option>)}</select>
          </label>
          <label className="f"><span className="f-l">Dietary needs</span>
            <select className="field" value={s.diet} onChange={(e) => up("diet", e.target.value)}>{["None", "Vegetarian", "Vegan", "Halal", "Jain", "Gluten-free"].map((x) => <option key={x}>{x}</option>)}</select>
          </label>
        </div>
      </Card>
      <Card title="Notifications" icon="bell">
        <div className="tgls">
          <Toggle k="emailUpdates" label="Launch updates" hint="Dates, venue and registration news." />
          <Toggle k="teamAlerts" label="Team activity" hint="Invites, joins and submission changes." />
          <Toggle k="roundReminders" label="Round reminders" hint="Deadlines and check-in reminders." />
        </div>
      </Card>
      <div className="dform-foot">
        <span className="dsmall" role="status">{saved ? "Saved." : ""}</span>
        <button className="btn btn-primary" type="submit">Save changes</button>
      </div>
    </form>
  );
}
