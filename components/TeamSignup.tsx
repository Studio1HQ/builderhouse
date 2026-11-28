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
type Person = { name: string; email: string; phone: string; github: string; linkedin: string; college: string; sameCollege?: boolean };
type Team = { team: string; size: number; city: string };
const EMPTY: Person = { name: "", email: "", phone: "", github: "", linkedin: "", college: "", sameCollege: true };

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

/** Friendly message for a field that fails the browser's built-in checks. */
function messageFor(el: HTMLInputElement) {
  const v = el.validity;
  if (v.valueMissing) return el.type === "checkbox" ? "Please accept to continue." : "This field is required.";
  if (v.typeMismatch && el.type === "email") return "Enter a valid email address.";
  if (v.patternMismatch) return el.title ? `Use the format ${el.title.replace(/^e\.g\.\s*/, "")}.` : "Check the format.";
  if (v.tooShort) return `Use at least ${el.minLength} characters.`;
  return el.validationMessage || "Check this field.";
}
/** Inline validation (no browser bubbles): marks each invalid field and focuses the first one. */
function validate(scope: HTMLElement) {
  let first: HTMLInputElement | null = null;
  scope.querySelectorAll<HTMLInputElement>("input, select, textarea").forEach((el) => {
    const holder = el.closest(".f, .ts-agree");
    if (el.checkValidity()) { el.removeAttribute("aria-invalid"); holder?.removeAttribute("data-err"); return; }
    el.setAttribute("aria-invalid", "true");
    holder?.setAttribute("data-err", messageFor(el));
    first ??= el;
  });
  (first as HTMLInputElement | null)?.focus();
  return !first;
}

function F({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`f ${wide ? "f-wide" : ""}`}>
      <span className="f-l">{label} <Star /><span className="sr-only">(required)</span></span>
      {children}
    </label>
  );
}

function PersonFields({ p, set, setSame, leader, leaderCollege }: { p: Person; set: (k: keyof Person, v: string) => void; setSame?: (v: boolean) => void; leader?: boolean; leaderCollege?: string }) {
  const same = !leader && p.sameCollege !== false;
  return (
    <div className="ts-grid">
      <F label="Full name"><input className="field" required value={p.name} onChange={(e) => set("name", e.target.value)} autoComplete={leader ? "name" : "off"} placeholder="Full name" maxLength={80} /></F>
      <F label="Email"><input className="field" type="email" required value={p.email} onChange={(e) => set("email", e.target.value)} autoComplete={leader ? "email" : "off"} placeholder="you@domain.com" maxLength={254} /></F>
      <F label="Phone"><input className="field" type="tel" required pattern="^\+?[0-9 ]{10,15}$" title="10–15 digits, optionally starting with +" value={p.phone} onChange={(e) => set("phone", e.target.value)} autoComplete={leader ? "tel" : "off"} placeholder="+91 98xxx xxxxx" /></F>
      <F label="GitHub"><input className="field" required pattern="^(https?://)?(www\.)?github\.com/[A-Za-z0-9-]+/?$" title="e.g. github.com/username" value={p.github} onChange={(e) => set("github", e.target.value)} placeholder="github.com/username" /></F>
      <F label="LinkedIn" wide><input className="field" required pattern="^(https?://)?([a-z]{2,3}\.)?linkedin\.com/in/[A-Za-z0-9_-]+/?$" title="e.g. linkedin.com/in/username" value={p.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="linkedin.com/in/username" /></F>
      <F label="College / organisation" wide>
        {!leader && (
          <span className="ts-same">
            <input type="checkbox" checked={same} onChange={(e) => setSame?.(e.target.checked)} />
            <span>Same as the team leader{leaderCollege ? ` (${leaderCollege})` : ""}</span>
          </span>
        )}
        {same ? null : <input className="field" required minLength={2} maxLength={120} value={p.college} onChange={(e) => set("college", e.target.value)} autoComplete={leader ? "organization" : "off"} placeholder={leader ? "Your college or company" : "This teammate's college or company"} />}
      </F>
    </div>
  );
}

export default function TeamSignup() {
  const form = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [team, setTeam] = useState<Team>({ team: "", size: 0, city: "" });
  const [people, setPeople] = useState<Person[]>([{ ...EMPTY }, { ...EMPTY }]);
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

  // ---- draft: autosave to this browser for 2 hours (never the password), restore on reload ----
  const DRAFT = "bh-signup-draft", TTL = 2 * 60 * 60 * 1000;
  const [restored, setRestored] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT);
      if (raw) {
        const d = JSON.parse(raw) as { at: number; step: number; team: Team; people: Person[] };
        if (Date.now() - d.at < TTL && d.team && Array.isArray(d.people) && d.people.length >= 2) {
          setTeam(d.team); setPeople(d.people.slice(0, 4)); setStep(Math.min(Math.max(0, d.step), 2)); setRestored(true);
        } else localStorage.removeItem(DRAFT);
      }
    } catch { /* storage unavailable */ }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current || state === "done") return;
    const t = setTimeout(() => {
      try {
        const empty = !team.team.trim() && people.every((p) => !p.name && !p.email && !p.phone && !p.github && !p.linkedin && !p.college);
        if (empty) localStorage.removeItem(DRAFT);
        else localStorage.setItem(DRAFT, JSON.stringify({ at: Date.now(), step, team, people }));
      } catch { /* storage full or blocked */ }
    }, 400);
    return () => clearTimeout(t);
  }, [team, people, step, state]);
  const clearDraft = () => {
    try { localStorage.removeItem(DRAFT); } catch { /* ignore */ }
    setTeam({ team: "", size: 0, city: "" }); setPeople([{ ...EMPTY }, { ...EMPTY }]); setPassword(""); setStep(0); setRestored(false);
  };

  // people[0] is the leader; teammates are added one at a time (team of 2 to 4 including the leader)
  const MAX = 4;
  const size = people.length;
  const steps = ["Team", "Leader", "Teammates", "Review"];
  const last = steps.length - 1;

  const setPerson = (i: number) => (k: keyof Person, v: string) => setPeople((ps) => ps.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  const addMate = () => setPeople((ps) => (ps.length < MAX ? [...ps, { ...EMPTY }] : ps));
  const setSame = (i: number) => (v: boolean) => setPeople((ps) => ps.map((p, j) => (j === i ? { ...p, sameCollege: v } : p)));
  // what gets saved: each person's own college, or the leader's when "same as leader" is ticked
  const collegeOf = (p: Person, i: number) => (i > 0 && p.sameCollege !== false ? people[0].college : p.college).trim();
  const removeMate = (i: number) => setPeople((ps) => (ps.length > 2 ? ps.filter((_, j) => j !== i) : ps));

  const fail = (m: string) => { setErr(m); setState("error"); };

  const next = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.current || checking || !validate(form.current)) return;
    const emails = people.map((p) => p.email.trim().toLowerCase());
    if (step === 2 && new Set(emails).size !== emails.length) return fail("Each person needs a different email.");
    // server-side checks before moving on: team name on the team step, emails on the people steps
    if (step <= 2) {
      setChecking(true);
      const r = await checkAvailability(step === 0 ? team.team.trim() : "", step === 1 ? [people[0].email] : step === 2 ? emails.slice(1) : []);
      setChecking(false);
      if (r?.nameTaken) { setNameState("taken"); return fail(`"${team.team.trim()}" is already taken. Pick another team name.`); }
      if (r?.takenEmails.length) return fail(`${r.takenEmails[0]} is already registered on another team. Each person can join only one team.`);
    }
    setState("idle"); setErr("");
    if (step < last) {
      // start everyone's college from the team's college (editable)
      setStep(step + 1); form.current?.scrollIntoView({ block: "start", behavior: "smooth" }); return;
    }
    void submit();
  };

  const submit = async () => {
    setState("sending");
    try {
      // 0) final availability check, before any account is created
      const r = await checkAvailability(team.team.trim(), people.map((p) => p.email));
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
        body: JSON.stringify({ ...team, size, org: people[0].college.trim(), members: people.map((p, i) => ({ name: p.name, email: p.email, phone: p.phone, github: p.github, linkedin: p.linkedin, college: collegeOf(p, i) })) }),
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
      try { localStorage.removeItem(DRAFT); } catch { /* ignore */ }
      setState("done");
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <div className="ts-done" role="status">
        <span className="ts-done-badge" aria-hidden="true">
          <svg viewBox="0 0 9 7" shapeRendering="crispEdges"><path d="M8 0h1v1H8zM7 1h1v1H7zM6 2h1v1H6zM0 3h1v1H0zM5 3h1v1H5zM1 4h1v1H1zM4 4h1v1H4zM2 5h1v1H2zM3 5h1v1H3z" fill="currentColor" /></svg>
        </span>
        <p className="ts-done-k">Registration complete</p>
        <h2>{team.team} is in.</h2>
        <p>Your leader account is ready and all {size} crew members are saved. Everyone on the team gets a confirmation email.</p>
        <ol className="ts-next">
          <li><b>Check your inbox</b><span>Confirmation emails are on their way to each member.</span></li>
          <li><b>Choose your track</b><span>Pick your track from My team in the dashboard.</span></li>
          <li><b>Stay in the loop</b><span>Announcements and support tickets live in the dashboard and on Discord.</span></li>
        </ol>
        <Link href="/dashboard" className="btn btn-primary btn-block">Open your dashboard</Link>
      </div>
    );
  }

  return (
    <form ref={form} className="auth-form ts" onSubmit={(e) => void next(e)} noValidate
      onInput={(e) => { const el = e.target as HTMLElement; el.removeAttribute("aria-invalid"); el.closest("[data-err]")?.removeAttribute("data-err"); }}>
      <ol className="ts-steps" aria-label="Registration steps">
        {steps.map((s, i) => (
          <li key={s} className={i === step ? "is-on" : i < step ? "is-done" : ""}>
            <button type="button" disabled={i >= step} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
              <span className="ts-n">{i < step ? "✓" : i + 1}</span><span className="ts-t">{s}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="ts-note"><span className="ts-req"><Star /> All fields are required.</span>
        <span className={`ts-draft${restored ? " is-restored" : ""}`} title="Saved only in this browser. Your password is never saved.">
          <i aria-hidden="true" />
          {restored ? <><b>Draft restored</b><button type="button" onClick={clearDraft}>Start over</button></> : <><b>Autosaved</b><span>Kept on this device for 2 hours</span></>}
        </span>
      </p>

      {step === 0 && (
        <div className="ts-pane" key="team">
          <h2 className="ts-h">Your team</h2>
          <div className="ts-grid ts-grid-team">
            <F label="Team name">
              <input className={`field${nameState === "taken" ? " is-bad" : ""}`} required minLength={2} maxLength={40} value={team.team}
                onChange={(e) => { setTeam({ ...team, team: e.target.value }); if (state === "error") setState("idle"); }}
                placeholder="Your team name" aria-invalid={nameState === "taken"} aria-describedby="ts-name-status" />
              <span id="ts-name-status" className={`ts-avail ${nameState}`} aria-live="polite">
                {nameState === "checking" ? "Checking availability…" : nameState === "free" ? "✓ Available" : nameState === "taken" ? "✕ Already taken. Try another name." : ""}
              </span>
            </F>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="ts-pane" key="leader">
          <h2 className="ts-h">Team leader <span>You. We&apos;ll contact you about the team.</span></h2>
          <PersonFields p={people[0]} set={setPerson(0)} leader />
          <F label="Password" wide><input className="field" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" /></F>
        </div>
      )}

      {step === 2 && (
        <div className="ts-pane" key="mates">
          <h2 className="ts-h">Teammates <span>Teams are 2 to 4 people, including you.</span></h2>
          <div className="ts-mates">
            {people.slice(1).map((p, k) => (
              <section className="ts-mate" key={k}>
                <header className="ts-mate-h">
                  <span className="ts-mate-n">{k + 2}</span>
                  <b>Teammate {k + 1}</b>
                  {size > 2 && <button type="button" className="ts-mate-x" onClick={() => removeMate(k + 1)} aria-label={`Remove teammate ${k + 1}`}>Remove</button>}
                </header>
                <PersonFields p={p} set={setPerson(k + 1)} setSame={setSame(k + 1)} leaderCollege={people[0].college.trim()} />
              </section>
            ))}
          </div>
          {size < MAX ? (
            <button type="button" className="ts-add" onClick={addMate}>
              <span aria-hidden="true">+</span> Add teammate <em>{size} of {MAX}</em>
            </button>
          ) : <p className="ts-full">Your team is full: {MAX} of {MAX} including you.</p>}
        </div>
      )}

      {step === last && (
        <div className="ts-pane" key="review">
          <h2 className="ts-h">Review <span>Check everything before you register.</span></h2>
          <div className="ts-sum">
            <div className="ts-sum-main">
              <span className="ts-sum-k">Team</span>
              <b className="ts-sum-name">{team.team}</b>
              <span className="ts-sum-meta">{size} members · Track chosen later in the dashboard</span>
            </div>
            <button type="button" className="ts-edit" onClick={() => setStep(0)}>Edit</button>
          </div>
          <ul className="ts-people">
            {people.map((p, i) => (
              <li key={i}>
                <div className="ts-person-h">
                  <span className="ts-av" aria-hidden="true">{p.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?"}</span>
                  <span className="ts-pi"><strong>{p.name}</strong>{i === 0 ? <em>Leader</em> : <i>Teammate {i}</i>}</span>
                  <button type="button" className="ts-edit" onClick={() => setStep(i === 0 ? 1 : 2)}>Edit</button>
                </div>
                <dl className="ts-person-d">
                  <div><dt>Email</dt><dd>{p.email}</dd></div>
                  <div><dt>Phone</dt><dd>{p.phone}</dd></div>
                  <div><dt>College</dt><dd>{collegeOf(p, i)}</dd></div>
                  <div><dt>Profiles</dt><dd><span>{p.github.replace(/^https?:\/\/(www\.)?/, "")}</span><span>{p.linkedin.replace(/^https?:\/\/(www\.)?/, "")}</span></dd></div>
                </dl>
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
