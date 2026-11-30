"use client";

import { useRef, useState } from "react";
import { MailIcon } from "@/components/Sprites";

/** Email-only launch-updates signup. Posts to /api/newsletter. */
// the airlock only opens for a valid email address
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const btn = useRef<HTMLButtonElement>(null);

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
      // send the mail into the black hole (SpaceRift listens for this)
      const b = btn.current?.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("bh-absorb", { detail: b ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : undefined }));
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
        <span className="news-input">
          <MailIcon className="news-mail" />
          <input
            id="news-email" className="field news-field" type="email" required autoComplete="email" placeholder="Enter your email address"
            value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={state === "error"}
          />
        </span>
        <button ref={btn} className="btn-airlock" type="submit" disabled={state === "sending" || !EMAIL_OK.test(email.trim())}
          title={EMAIL_OK.test(email.trim()) ? undefined : "Enter your email address first"}>
          {state === "sending" ? "Sending…" : state === "done" ? "You're in" : "Enter the airlock"}
        </button>
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <p className={`news-msg ${state}`} role="status" aria-live="polite">{state === "done" || state === "error" ? msg : "No spam. Unsubscribe anytime."}</p>
    </form>
  );
}
