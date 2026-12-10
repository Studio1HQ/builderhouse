"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MailIcon } from "@/components/Sprites";
import ConsentTicks, { consentErrors, type Consent } from "@/components/ConsentTicks";
import { EMAIL_OK, HACKATHON_SLUG, postForm, saveToNeon, storedRef, type FieldErrors } from "@/lib/forms";
import { trackEvent } from "@/lib/analytics";

const ROLES = [
  { v: "student", l: "Student" },
  { v: "professional", l: "Working professional" },
  { v: "other", l: "Something else" },
] as const;

/**
 * Waitlist in the airlock: saved to Studio1's Supabase via the website API (lib/forms.ts).
 * Everyone on it gets an email when registrations open.
 * The section keeps its compact look (email + "Enter the airlock"); the rest of the details open in a pop-up.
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
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const shown = useRef(0);
  useEffect(() => { shown.current = Date.now(); }, []);

  const clear = (k: string) => { if (errors[k]) setErrors(({ [k]: _drop, ...rest }) => rest); if (state === "error") setState("idle"); };
  const emailOk = EMAIL_OK.test(email.trim());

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
    if (!r.already) trackEvent("waitlist_signup", { role });
    setState("done");
    setOpen(false);
    setMsg(r.already ? "You're already on the waitlist. We'll email you when registrations open." : "You're on the waitlist. Check your inbox for a confirmation.");
    // send the mail into the black hole (SpaceRift listens for this) once the pop-up has closed
    requestAnimationFrame(() => {
      const b = btn.current?.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("bh-absorb", { detail: b ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : undefined }));
    });
  };

  // Enter in a text field moves to the next control (phones show "Next"); the button sends the form
  const nextOnEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const els = [...(e.currentTarget.form?.querySelectorAll<HTMLElement>("input:not([type=hidden]):not(.hp), button[type=submit]") ?? [])];
    els[els.indexOf(e.currentTarget) + 1]?.focus();
  };

  const err = (k: string) => errors[k] ? <span className="f-err" id={`wl-${k}-err`}>{errors[k]}</span> : null;
  const inv = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `wl-${k}-err` } : {});

  return (
    <>
      {/* compact: the same small airlock row as before; the button opens the details pop-up */}
      <form className="news" onSubmit={(e) => { e.preventDefault(); if (emailOk && state !== "done") setOpen(true); }} noValidate>
        <div className="news-row">
          <label htmlFor="news-email" className="sr-only">Email address</label>
          <span className="news-input">
            <MailIcon className="news-mail" />
            <input id="news-email" className="field news-field" type="email" required autoComplete="email" placeholder="Enter your email address" maxLength={254} enterKeyHint="go" inputMode="email" autoCapitalize="none" spellCheck={false}
              value={email} onChange={(e) => { setEmail(e.target.value); clear("email"); }} disabled={state === "done"} />
          </span>
          <button ref={btn} className="btn-airlock" type="submit" disabled={!emailOk || state === "done"}
            title={emailOk ? undefined : "Enter your email address first"} aria-haspopup="dialog">
            {state === "done" ? "You're in" : "Enter the airlock"}
          </button>
        </div>
        <p className={`news-msg ${state === "done" ? "done" : ""}`} role="status" aria-live="polite">{state === "done" ? msg : "No spam. Unsubscribe anytime."}</p>
      </form>

      {open && (
        <Modal onClose={() => { setOpen(false); requestAnimationFrame(() => btn.current?.focus()); }} busy={state === "sending"}>
          <form className="wl wlm-form" onSubmit={submit} noValidate>
            <div className="wl-grid">
              <label className="wl-f">
                <span className="f-l">Your name</span>
                <input className="field" required autoComplete="name" placeholder="Full name" maxLength={80} autoFocus enterKeyHint="next" onKeyDown={nextOnEnter}
                  value={name} onChange={(e) => { setName(e.target.value); clear("name"); }} {...inv("name")} />
                {err("name")}
              </label>
              <label className="wl-f">
                <span className="f-l">Email</span>
                <input className="field" type="email" required autoComplete="email" placeholder="you@example.com" maxLength={254} enterKeyHint="next" inputMode="email" autoCapitalize="none" spellCheck={false} onKeyDown={nextOnEnter}
                  value={email} onChange={(e) => { setEmail(e.target.value); clear("email"); }} {...inv("email")} />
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
              <span className="f-l">College or company <span className="f-opt">Optional</span></span>
              <input className="field" autoComplete="organization" placeholder="Where you study or work" maxLength={120} enterKeyHint="next" onKeyDown={nextOnEnter}
                value={org} onChange={(e) => { setOrg(e.target.value); clear("organisation"); }} {...inv("organisation")} />
              {err("organisation")}
            </label>
            <ConsentTicks id="wl" purpose="waitlist sign-up" values={consent}
              errors={{ contactConsent: errors.contactConsent, emailUpdates: errors.emailUpdates }}
              onChange={(f, v) => { setConsent((c) => ({ ...c, [f]: v })); clear(f); }} />
            <div className="wlm-foot">
              <button className="btn btn-primary" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Join the waitlist"}</button>
              {state === "error" && <p className="pf-msg-err" role="alert">{msg}</p>}
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
          </form>
        </Modal>
      )}
    </>
  );
}

/** Centred dialog over a dim backdrop: Esc / backdrop / × close it; the page behind doesn't scroll. */
function Modal({ children, onClose, busy }: { children: React.ReactNode; onClose: () => void; busy: boolean }) {
  const close = useRef(onClose);
  close.current = onClose;
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) { close.current(); return; }
      // Tab / Shift+Tab stay inside the dialog
      if (e.key !== "Tab" || !card.current) return;
      const f = [...card.current.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled):not(.hp), textarea, select")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], at = document.activeElement;
      if (e.shiftKey && (at === first || !card.current.contains(at))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !card.current.contains(at))) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [busy]);
  return createPortal(
    <div className="wlm" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div ref={card} className="wlm-card" role="dialog" aria-modal="true" aria-labelledby="wlm-title">
        <div className="wlm-head">
          <div>
            <h2 id="wlm-title" className="wlm-title">Join the waitlist</h2>
            <p className="wlm-sub">A few details, and we&apos;ll email you the moment registrations open.</p>
          </div>
          <button type="button" className="wlm-x" onClick={onClose} disabled={busy} aria-label="Close">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
