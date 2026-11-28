"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="f">
      <span className="f-l">{label}</span>
      {children}
      {hint && <span className="f-h">{hint}</span>}
    </label>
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
