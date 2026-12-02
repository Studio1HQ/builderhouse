"use client";

import { useEffect, useRef, useState } from "react";
import { MailIcon } from "@/components/Sprites";
import ConsentTicks, { consentErrors, type Consent } from "@/components/ConsentTicks";
import { EMAIL_OK, HACKATHON_SLUG, postForm, saveToNeon, storedRef, type FieldErrors } from "@/lib/forms";

const ROLES = [
  { v: "student", l: "Student" },
  { v: "professional", l: "Working professional" },
  { v: "other", l: "Something else" },
] as const;

/**
 * Waitlist in the airlock: saved to Studio1's Supabase via the website API (lib/forms.ts).
 * Everyone on it gets an email when registrations open.
 */
export default function Waitlist() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [org, setOrg] = useState("");
  const [consent, setConsent] = useState<Consent>({ contactConsent: false, emailUpdates: false });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const btn = useRef<HTMLButtonElement>(null);
  const shown = useRef(0);
  useEffect(() => { shown.current = Date.now(); }, []);

  const clear = (k: string) => { if (errors[k]) setErrors(({ [k]: _drop, ...rest }) => rest); if (state === "error") setState("idle"); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const honeypot = (new FormData(e.currentTarget).get("website") as string) || "";
    const local: FieldErrors = {
      ...(name.trim().length < 2 ? { name: "Enter your name." } : {}),
      ...(EMAIL_OK.test(email.trim()) ? {} : { email: "Enter a valid email address." }),
      ...(role ? {} : { role: "Pick one." }),
      ...consentErrors(consent),
    };
    if (Object.keys(local).length) { setErrors(local); setState("error"); setMsg("Check the highlighted fields."); return; }
    setState("sending"); setErrors({});
    const body = {
      hackathon: HACKATHON_SLUG, name: name.trim(), email: email.trim(), role, organisation: org.trim() || undefined,
      source: "airlock", ref: storedRef(), ...consent, website: honeypot, fillMs: Date.now() - shown.current,
    };
    // saved by Studio1's website (Supabase) exactly as before; once it's accepted, a copy also goes to Neon
    const r = await postForm("/api/hackathons/waitlist", body);
    if (!r.ok) { setErrors(r.fields); setState("error"); setMsg(r.error); return; }
    void saveToNeon("/api/waitlist", body);
    setState("done");
    // send the mail into the black hole (SpaceRift listens for this)
    const b = btn.current?.getBoundingClientRect();
    window.dispatchEvent(new CustomEvent("bh-absorb", { detail: b ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : undefined }));
    setMsg(r.already ? "You're already on the waitlist. We'll email you when registrations open." : "You're on the waitlist. Check your inbox for a confirmation.");
  };

  if (state === "done") {
    return <p className="news-msg done wl-done" role="status">{msg}</p>;
  }

  const err = (k: string) => errors[k] ? <span className="f-err" id={`wl-${k}-err`}>{errors[k]}</span> : null;
  const inv = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `wl-${k}-err` } : {});

  return (
    <form className="news wl" onSubmit={submit} noValidate>
      <div className="wl-grid">
        <label className="wl-f">
          <span className="sr-only">Your name</span>
          <input className="field news-field" required autoComplete="name" placeholder="Your name" maxLength={80}
            value={name} onChange={(e) => { setName(e.target.value); clear("name"); }} {...inv("name")} />
          {err("name")}
        </label>
        <label className="wl-f">
          <span className="sr-only">Email address</span>
          <span className="news-input">
            <MailIcon className="news-mail" />
            <input className="field news-field" type="email" required autoComplete="email" placeholder="Email address" maxLength={254}
              value={email} onChange={(e) => { setEmail(e.target.value); clear("email"); }} {...inv("email")} />
          </span>
          {err("email")}
        </label>
      </div>
      <fieldset className="wl-roles" {...inv("role")}>
        <legend>I&apos;m a</legend>
        <div className="wl-chips">
          {ROLES.map((r) => (
            <label key={r.v} className={`wl-chip${role === r.v ? " is-on" : ""}`}>
              <input type="radio" name="role" value={r.v} checked={role === r.v} onChange={() => { setRole(r.v); clear("role"); }} />
              {r.l}
            </label>
          ))}
        </div>
        {err("role")}
      </fieldset>
      <label className="wl-f">
        <span className="sr-only">College or company (optional)</span>
        <input className="field news-field" autoComplete="organization" placeholder="College or company (optional)" maxLength={120}
          value={org} onChange={(e) => { setOrg(e.target.value); clear("organisation"); }} {...inv("organisation")} />
        {err("organisation")}
      </label>
      <ConsentTicks id="wl" purpose="waitlist sign-up" values={consent}
        errors={{ contactConsent: errors.contactConsent, emailUpdates: errors.emailUpdates }}
        onChange={(f, v) => { setConsent((c) => ({ ...c, [f]: v })); clear(f); }} />
      <div className="wl-foot">
        <button ref={btn} className="btn-airlock" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Enter the airlock"}
        </button>
        <p className={`news-msg ${state}`} role="status" aria-live="polite">{state === "error" ? msg : "No spam. Unsubscribe anytime."}</p>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
    </form>
  );
}
