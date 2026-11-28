"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EVENT } from "@/lib/event";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="f">
      <span className="f-l">{label}</span>
      {children}
      {hint && <span className="f-h">{hint}</span>}
    </label>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="notice" role="status">
      <span className="chip-dot" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not log in.");
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/dashboard") ? next : "/dashboard"); // client-side: music keeps playing
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not log in.");
      setState("error");
    }
  };
  return (
    <form className="auth-form" onSubmit={submit}>
      <Field label="Email"><input className="field" name="email" type="email" required autoComplete="email" placeholder="you@domain.com" /></Field>
      <Field label="Password"><input className="field" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" /></Field>
      <button className="btn btn-primary btn-block" type="submit" disabled={state === "sending"}>{state === "sending" ? "Logging in…" : "Log in"}</button>
      {state === "error" && <p className="news-msg error" role="alert">{err}</p>}
      <p className="auth-demo">Demo mode: enter any email and password to open the dashboard.</p>
      <p className="auth-alt">New here? <Link href="/signup">Create an account</Link></p>
    </form>
  );
}

export function SignupForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    try {
      // Registrations aren't open yet: save the interest so we can notify them.
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: fd.get("email"),
          source: "signup-interest",
          note: `name=${fd.get("name")}; org=${fd.get("org")}; role=${fd.get("role")}; domain=${fd.get("domain")}; team=${fd.get("team")}`,
        }),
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
      <div className="auth-done">
        <Notice>You&apos;re on the launch list. We&apos;ll email you the moment registrations open.</Notice>
        <Link href="/" className="btn btn-glass btn-block">Back to Builder House</Link>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="f-grid">
        <Field label="Full name"><input className="field" name="name" required autoComplete="name" placeholder="Ada Lovelace" /></Field>
        <Field label="Email"><input className="field" name="email" type="email" required autoComplete="email" placeholder="you@domain.com" /></Field>
      </div>
      <Field label="Password" hint="At least 8 characters."><input className="field" name="password" type="password" minLength={8} required autoComplete="new-password" placeholder="••••••••" /></Field>
      <Field label="College / organisation"><input className="field" name="org" required placeholder="Where you study or work" /></Field>
      <div className="f-grid">
        <Field label="Role">
          <select className="field" name="role" defaultValue="" required>
            <option value="" disabled>Choose…</option>
            <option>Developer</option><option>Designer</option><option>Product</option><option>Other</option>
          </select>
        </Field>
        <Field label="Domain">
          <select className="field" name="domain" defaultValue="" required>
            <option value="" disabled>Choose…</option>
            {EVENT.domains.map((d) => <option key={d.name}>{d.name}</option>)}
          </select>
        </Field>
      </div>
      <fieldset className="f seg">
        <legend className="f-l">Team</legend>
        <label><input type="radio" name="team" value="have-team" defaultChecked /><span>I have a team</span></label>
        <label><input type="radio" name="team" value="looking" /><span>Looking for one</span></label>
      </fieldset>
      <div className="f-grid">
        <Field label="GitHub (optional)"><input className="field" name="github" placeholder="github.com/you" /></Field>
        <Field label="LinkedIn (optional)"><input className="field" name="linkedin" placeholder="linkedin.com/in/you" /></Field>
      </div>
      <Notice>Registrations open soon. Sign up now and you&apos;ll be first to know.</Notice>
      <button className="btn btn-primary btn-block" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Saving…" : "Join the launch list"}
      </button>
      {state === "error" && <p className="news-msg error" role="alert">{err}</p>}
      <p className="auth-alt">Already have an account? <Link href="/login">Log in</Link></p>
    </form>
  );
}
