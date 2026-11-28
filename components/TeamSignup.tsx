"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EVENT } from "@/lib/event";
import { authClient, safeAuth } from "@/lib/auth/client";

/**
 * Team registration, one step at a time:
 *   Team → Team leader → Member 2 … Member N → Review.
 * Every field is required (marked with a pixel star).
 */
type Person = { name: string; email: string; phone: string; github: string; linkedin: string; role: string };
type Team = { team: string; size: number; domain: string; org: string; city: string };
const EMPTY: Person = { name: "", email: "", phone: "", github: "", linkedin: "", role: "" };
const ROLES = ["Developer", "Designer", "Product", "ML / Data", "Other"];

type Check = { nameTaken: boolean; takenEmails: string[] };
/** Asks the server whether the team name / emails are free. null = couldn't check (the server re-checks on submit anyway). */
async function checkAvailability(team: string, emails: string[]): Promise<Check | null> {
  try {
    const r = await fetch("/api/register/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ team, emails }) });
    const d = await r.json();
    return r.ok && d.ok ? d : null;
  } catch { return null; }
}

export function ReqStar() {
  return <Star />;
}

function Star() {
  return (
    <svg className="req-star" viewBox="0 0 5 5" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="0" width="1" height="5" /><rect x="0" y="2" width="5" height="1" /><rect x="1" y="1" width="3" height="3" />
    </svg>
  );
}

function F({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`f ${wide ? "f-wide" : ""}`}>
      <span className="f-l">{label} <Star /><span className="sr-only">(required)</span></span>
      {children}
    </label>
  );
}

function PersonFields({ p, set, leader }: { p: Person; set: (k: keyof Person, v: string) => void; leader?: boolean }) {
  return (
    <div className="ts-grid">
      <F label="Full name"><input className="field" required value={p.name} onChange={(e) => set("name", e.target.value)} autoComplete={leader ? "name" : "off"} placeholder="Ada Lovelace" maxLength={80} /></F>
      <F label="Email"><input className="field" type="email" required value={p.email} onChange={(e) => set("email", e.target.value)} autoComplete={leader ? "email" : "off"} placeholder="you@domain.com" maxLength={254} /></F>
      <F label="Phone"><input className="field" type="tel" required pattern="^\+?[0-9 ]{10,15}$" title="10–15 digits, optionally starting with +" value={p.phone} onChange={(e) => set("phone", e.target.value)} autoComplete={leader ? "tel" : "off"} placeholder="+91 98xxx xxxxx" /></F>
      <F label="Role">
        <select className="field" required value={p.role} onChange={(e) => set("role", e.target.value)}>
          <option value="" disabled>Choose…</option>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </select>
      </F>
      <F label="GitHub"><input className="field" required pattern="^(https?://)?(www\.)?github\.com/[A-Za-z0-9-]+/?$" title="e.g. github.com/username" value={p.github} onChange={(e) => set("github", e.target.value)} placeholder="github.com/username" /></F>
      <F label="LinkedIn"><input className="field" required pattern="^(https?://)?([a-z]{2,3}\.)?linkedin\.com/in/[A-Za-z0-9_-]+/?$" title="e.g. linkedin.com/in/username" value={p.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="linkedin.com/in/username" /></F>
    </div>
  );
}

export default function TeamSignup() {
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [team, setTeam] = useState<Team>({ team: "", size: 0, domain: "", org: "", city: "" });
  const [people, setPeople] = useState<Person[]>([{ ...EMPTY }]);
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const [nameState, setNameState] = useState<"" | "checking" | "free" | "taken">("");
  const [checking, setChecking] = useState(false);

  // live team-name availability while typing
  useEffect(() => {
    const name = team.team.trim();
    if (name.length < 2) { setNameState(""); return; }
    setNameState("checking");
    const t = setTimeout(async () => {
      const r = await checkAvailability(name, []);
      setNameState(r ? (r.nameTaken ? "taken" : "free") : "");
    }, 400);
    return () => clearTimeout(t);
  }, [team.team]);

  const size = team.size || 2;
  // steps: 0 team, 1 leader, 2..size members, size+1 review
  const steps = ["Team", "Leader", ...Array.from({ length: size - 1 }, (_, i) => `Member ${i + 2}`), "Review"];
  const last = steps.length - 1;

  const setSize = (n: number) => {
    setTeam((t) => ({ ...t, size: n }));
    setPeople((ps) => Array.from({ length: n }, (_, i) => ps[i] ?? { ...EMPTY }));
  };
  const setPerson = (i: number) => (k: keyof Person, v: string) => setPeople((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p)));

  const fail = (m: string) => { setErr(m); setState("error"); };

  const next = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.current?.reportValidity() || checking) return;
    if (step >= 1 && step <= size) {
      const mine = people[step - 1].email.trim().toLowerCase();
      if (people.some((p, j) => j < step - 1 && p.email.trim().toLowerCase() === mine)) return fail("Each member needs a different email.");
    }
    // server-side checks before moving on: team name on step 1, each member's email on their step
    if (step === 0 || (step >= 1 && step <= size)) {
      setChecking(true);
      const r = await checkAvailability(step === 0 ? team.team.trim() : "", step === 0 ? [] : [people[step - 1].email]);
      setChecking(false);
      if (r?.nameTaken) { setNameState("taken"); return fail(`"${team.team.trim()}" is already taken. Pick another team name.`); }
      if (r?.takenEmails.length) return fail(`${r.takenEmails[0]} is already registered on another team. Each person can join only one team.`);
    }
    setState("idle"); setErr("");
    if (step < last) { setStep(step + 1); form.current?.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
    void submit();
  };

  const submit = async () => {
    setState("sending");
    try {
      // 0) final availability check, before any account is created
      const r = await checkAvailability(team.team.trim(), people.slice(0, size).map((p) => p.email));
      if (r?.nameTaken) { setNameState("taken"); setStep(0); throw new Error(`"${team.team.trim()}" was just taken by another team. Pick another name.`); }
      if (r?.takenEmails.length) throw new Error(`${r.takenEmails[0]} is already registered on another team. Each person can join only one team.`);
      // 1) the team leader's account (Neon Auth). If it already exists, sign in with the same password.
      const leader = people[0];
      const up = await safeAuth(() => authClient.signUp.email({ email: leader.email.trim().toLowerCase(), password, name: leader.name.trim() }));
      if (up.error) {
        const exists = /exist/i.test(`${up.error.code ?? ""} ${up.error.message ?? ""}`);
        if (!exists) throw new Error(up.error.message || "Couldn't create your account.");
        const inn = await safeAuth(() => authClient.signIn.email({ email: leader.email.trim().toLowerCase(), password }));
        if (inn.error) throw new Error("An account with this email already exists. Use its password, or log in first.");
      }
      // 2) the team (Postgres), linked to the signed-in leader
      const res = await fetch("/api/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...team, members: people.slice(0, size) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      try {
        const ref = localStorage.getItem("bh-ref");
        if (ref && !localStorage.getItem("bh-ref-signed")) {
          localStorage.setItem("bh-ref-signed", "1");
          fetch("/api/referral", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: ref, event: "signup" }) }).catch(() => {});
        }
      } catch { /* storage unavailable */ }
      setState("done");
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div className="ts-done">
        <p className="ts-done-k">Team registered</p>
        <h2>{team.team} is on the list.</h2>
        <p>We&apos;ve saved all {size} crew members, and your leader account is ready. Everyone will get a confirmation at their email when registrations open.</p>
        <Link href="/dashboard" className="btn btn-primary btn-block">Open your dashboard</Link>
      </div>
    );
  }

  return (
    <form ref={form} className="auth-form ts" onSubmit={(e) => void next(e)} noValidate={false}>
      <ol className="ts-steps" aria-label="Registration steps">
        {steps.map((s, i) => (
          <li key={s} className={i === step ? "is-on" : i < step ? "is-done" : ""}>
            <button type="button" disabled={i >= step} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
              <span className="ts-n">{i < step ? "✓" : i + 1}</span><span className="ts-t">{s}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="ts-note"><Star /> All fields are required.</p>

      {step === 0 && (
        <div className="ts-pane" key="team">
          <h2 className="ts-h">Your team</h2>
          <div className="ts-grid">
            <F label="Team name">
              <input className={`field${nameState === "taken" ? " is-bad" : ""}`} required minLength={2} maxLength={40} value={team.team}
                onChange={(e) => { setTeam({ ...team, team: e.target.value }); if (state === "error") setState("idle"); }}
                placeholder="e.g. Null Pointers" aria-invalid={nameState === "taken"} aria-describedby="ts-name-status" />
              <span id="ts-name-status" className={`ts-avail ${nameState}`} aria-live="polite">
                {nameState === "checking" ? "Checking availability…" : nameState === "free" ? "✓ Available" : nameState === "taken" ? "✕ Already taken. Try another name." : ""}
              </span>
            </F>
            <F label="Domain">
              <select className="field" required value={team.domain} onChange={(e) => setTeam({ ...team, domain: e.target.value })}>
                <option value="" disabled>Choose…</option>
                {EVENT.domains.map((d) => <option key={d.name}>{d.name}</option>)}
              </select>
            </F>
            <F label="College / organisation"><input className="field" required maxLength={120} value={team.org} onChange={(e) => setTeam({ ...team, org: e.target.value })} placeholder="Where most of you study or work" /></F>
            <F label="City"><input className="field" required maxLength={60} value={team.city} onChange={(e) => setTeam({ ...team, city: e.target.value })} placeholder="Kolkata" /></F>
          </div>
          <fieldset className="f seg ts-size">
            <legend className="f-l">Team size <Star /> <span className="ts-size-hint">2 to 4 people per team</span></legend>
            {[2, 3, 4].map((n) => (
              <label key={n}><input type="radio" name="size" value={n} required checked={team.size === n} onChange={() => setSize(n)} /><span>{n} members</span></label>
            ))}
          </fieldset>
        </div>
      )}

      {step === 1 && (
        <div className="ts-pane" key="leader">
          <h2 className="ts-h">Team leader <span>You. We&apos;ll contact you about the team.</span></h2>
          <PersonFields p={people[0]} set={setPerson(0)} leader />
          <F label="Password" wide><input className="field" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" /></F>
        </div>
      )}

      {step >= 2 && step <= size && (
        <div className="ts-pane" key={`m${step}`}>
          <h2 className="ts-h">Member {step} <span>of {size}</span></h2>
          <PersonFields p={people[step - 1]} set={setPerson(step - 1)} />
        </div>
      )}

      {step === last && (
        <div className="ts-pane" key="review">
          <h2 className="ts-h">Review</h2>
          <dl className="ts-review">
            <div><dt>Team</dt><dd>{team.team} · {team.size} members</dd></div>
            <div><dt>Domain</dt><dd>{team.domain}</dd></div>
            <div><dt>From</dt><dd>{team.org}, {team.city}</dd></div>
          </dl>
          <ul className="ts-people">
            {people.slice(0, size).map((p, i) => (
              <li key={i}>
                <span className="ts-av" aria-hidden="true">{p.name.trim().charAt(0).toUpperCase() || "?"}</span>
                <span className="ts-pi"><strong>{p.name}{i === 0 && <em>Leader</em>}</strong><span>{p.email} · {p.role}</span></span>
                <button type="button" className="ts-edit" onClick={() => setStep(i + 1)}>Edit</button>
              </li>
            ))}
          </ul>
          <label className="ts-agree">
            <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>Everyone on the team agrees to the <Link href="/code-of-conduct">Code of Conduct</Link> and <Link href="/terms">Terms</Link>. <Star /></span>
          </label>
        </div>
      )}

      <div className="ts-nav">
        {step > 0 && <button type="button" className="btn btn-glass" onClick={() => { setStep(step - 1); setState("idle"); }}>Back</button>}
        <button className="btn btn-primary" type="submit" disabled={state === "sending" || checking || (step === 0 && nameState === "taken")}>
          {step === last ? (state === "sending" ? "Registering…" : "Register team") : checking ? "Checking…" : `Continue to ${steps[step + 1]}`}
        </button>
      </div>
      {state === "error" && <p className="news-msg error" role="alert">{err}</p>}
      <p className="auth-alt">Already registered? <Link href="/login">Log in</Link></p>
    </form>
  );
}
