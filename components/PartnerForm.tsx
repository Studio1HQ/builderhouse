"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ConsentTicks, { consentErrors, type Consent } from "@/components/ConsentTicks";
import { ReqStar } from "@/components/TeamSignup";
import { EMAIL_OK, HACKATHON_SLUG, postForm, saveToNeon, type FieldErrors } from "@/lib/forms";

const KINDS = [
  { v: "sponsor", l: "Sponsor" },
  { v: "chapter_partner", l: "Chapter partner" },
  { v: "partner", l: "Partner" },
  { v: "community_partner", l: "Community partner" },
] as const;

type Values = { orgName: string; orgUrl: string; contactName: string; email: string; contactRole: string; phone: string; audience: string; message: string };
const EMPTY: Values = { orgName: "", orgUrl: "", contactName: "", email: "", contactRole: "", phone: "", audience: "", message: "" };

/**
 * Sponsor / partner application. Saved to Studio1's Supabase via the website API (lib/forms.ts);
 * the Studio1 team reviews it on the internal dashboard and replies by email.
 */
export default function PartnerForm({ initialKind = "" }: { initialKind?: string }) {
  const [kind, setKind] = useState(KINDS.some((k) => k.v === initialKind) ? initialKind : "");
  const [v, setV] = useState<Values>(EMPTY);
  const [consent, setConsent] = useState<Consent>({ contactConsent: false, emailUpdates: false });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [shown, setShown] = useState(0);
  useEffect(() => { setShown(Date.now()); }, []);

  const clear = (k: string) => { if (errors[k]) setErrors(({ [k]: _drop, ...rest }) => rest); if (state === "error") setState("idle"); };
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV({ ...v, [k]: e.target.value }); clear(k); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const honeypot = (new FormData(e.currentTarget).get("website") as string) || "";
    const url = v.orgUrl.trim();
    const local: FieldErrors = {
      ...(kind ? {} : { kind: "Pick how you'd like to partner." }),
      ...(v.orgName.trim().length < 2 ? { orgName: "Enter your organisation's name." } : {}),
      ...(url && !/^https?:\/\/\S+\.\S+/i.test(url) ? { orgUrl: "Start the link with https://" } : {}),
      ...(v.contactName.trim().length < 2 ? { contactName: "Enter your name." } : {}),
      ...(EMAIL_OK.test(v.email.trim()) ? {} : { email: "Enter a valid email address." }),
      ...(v.message.trim().length < 20 ? { message: "Tell us a little more (at least 20 characters)." } : {}),
      ...consentErrors(consent),
    };
    if (Object.keys(local).length) { setErrors(local); setState("error"); setMsg("Check the highlighted fields."); return; }
    setState("sending"); setErrors({});
    const opt = (s: string) => s.trim() || undefined;
    const body = {
      hackathon: HACKATHON_SLUG, kind, orgName: v.orgName.trim(), orgUrl: opt(url), contactName: v.contactName.trim(), email: v.email.trim(),
      contactRole: opt(v.contactRole), phone: opt(v.phone), audience: opt(v.audience), message: v.message.trim(),
      ...consent, website: honeypot, fillMs: Date.now() - shown,
    };
    // saved by Studio1's website (Supabase) exactly as before; once it's accepted, a copy also goes to Neon
    const r = await postForm("/api/hackathons/partners", body);
    if (!r.ok) { setErrors(r.fields); setState("error"); setMsg(r.error); return; }
    void saveToNeon("/api/partner", body);
    setState("done");
  };

  if (state === "done") {
    return (
      <div className="pf-done" role="status">
        <p className="pf-done-k">Application sent</p>
        <p>Thanks for reaching out. Check your inbox for a confirmation. Someone from the Studio1 team will reply within a few working days.</p>
        <Link href="/" className="btn btn-glass btn-sm">Back to site</Link>
      </div>
    );
  }

  const err = (k: string) => errors[k] ? <span className="f-err" id={`pf-${k}-err`}>{errors[k]}</span> : null;
  const inv = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `pf-${k}-err` } : {});
  const field = (k: keyof Values, label: string, input: React.ReactNode, opts: { req?: boolean; size?: "half" | "third" | "wide"; cls?: string } = {}) => (
    <label className={`f f-${opts.size ?? "half"}${opts.cls ? ` ${opts.cls}` : ""}`}>
      <span className="f-l">{label} {opts.req ? <><ReqStar /><span className="sr-only">(required)</span></> : <span className="f-opt">Optional</span>}</span>
      {input}
      {err(k)}
    </label>
  );

  return (
    <form className="pf" onSubmit={submit} noValidate>
      <fieldset className="pf-kinds" {...inv("kind")}>
        <legend className="f-l">How would you like to partner? <ReqStar /></legend>
        <div className="wl-chips">
          {KINDS.map((k) => (
            <label key={k.v} className={`wl-chip${kind === k.v ? " is-on" : ""}`}>
              <input type="radio" name="kind" value={k.v} checked={kind === k.v} onChange={() => { setKind(k.v); clear("kind"); }} />
              {k.l}
            </label>
          ))}
        </div>
        {err("kind")}
      </fieldset>
      <div className="pf-grid">
        {field("orgName", "Organisation", <input className="field" required maxLength={120} autoComplete="organization" placeholder="Company, community or club" value={v.orgName} onChange={set("orgName")} {...inv("orgName")} />, { req: true })}
        {field("orgUrl", "Website", <input className="field" type="url" maxLength={300} placeholder="https://…" value={v.orgUrl} onChange={set("orgUrl")} {...inv("orgUrl")} />)}
        {field("contactName", "Your name", <input className="field" required maxLength={80} autoComplete="name" placeholder="Full name" value={v.contactName} onChange={set("contactName")} {...inv("contactName")} />, { req: true })}
        {field("email", "Email", <input className="field" type="email" required maxLength={254} autoComplete="email" placeholder="you@company.com" value={v.email} onChange={set("email")} {...inv("email")} />, { req: true })}
        {field("contactRole", "Your role", <input className="field" maxLength={80} autoComplete="organization-title" placeholder="e.g. DevRel lead" value={v.contactRole} onChange={set("contactRole")} {...inv("contactRole")} />, { size: "third" })}
        {field("phone", "Phone", <input className="field" type="tel" maxLength={20} autoComplete="tel" placeholder="+91 98xxx xxxxx" value={v.phone} onChange={set("phone")} {...inv("phone")} />, { size: "third" })}
        {field("audience", "Reach", <input className="field" maxLength={120} placeholder="e.g. 5k members" value={v.audience} onChange={set("audience")} {...inv("audience")} />, { size: "third", cls: "f-reach" })}
        {field("message", "What would you like to do together?", <textarea className="field pf-msg" required minLength={20} maxLength={2000} rows={3} placeholder="What you'd like to offer or try with Builder House" value={v.message} onChange={set("message")} {...inv("message")} />, { req: true, size: "wide" })}
      </div>
      <ConsentTicks id="pf" purpose="application" values={consent}
        errors={{ contactConsent: errors.contactConsent, emailUpdates: errors.emailUpdates }}
        onChange={(f, val) => { setConsent((c) => ({ ...c, [f]: val })); clear(f); }} />
      <div className="pf-foot">
        <button className="btn btn-primary" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send application"}</button>
        {state === "error" && <p className="pf-msg-err" role="alert">{msg}</p>}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
    </form>
  );
}
