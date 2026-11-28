"use client";

import { useState } from "react";
import BlackHoleLoop from "@/components/BlackHoleLoop";

/** Email-only launch-updates signup. Posts to /api/newsletter. */
export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [hot, setHot] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const company = (new FormData(e.currentTarget).get("company") as string) || "";
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, source: "newsletter" }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      setState("done");
      setMsg(data.already ? "You're already on the list." : "You're in. Launch updates are headed your way.");
      setEmail("");
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  return (
    <form className="news" onSubmit={submit} noValidate>
      <div className="news-row">
        <label htmlFor="news-email" className="sr-only">Email address</label>
        <input
          id="news-email" className="field news-field" type="email" required autoComplete="email" placeholder="you@domain.com"
          value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={state === "error"}
        />
        <button className="btn-portal" type="submit" disabled={state === "sending"} onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)}>
          <BlackHoleLoop className="bp-space" fast={hot || state === "sending"} />
          <span className="bp-label">{state === "sending" ? "Opening…" : "Enter the airlock"}</span>
        </button>
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <p className={`news-msg ${state}`} role="status" aria-live="polite">{state === "done" || state === "error" ? msg : "No spam. Unsubscribe anytime."}</p>
    </form>
  );
}
