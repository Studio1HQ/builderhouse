"use client";

// Last-resort fallback if the root layout itself fails. Kept dependency-free.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100svh", display: "grid", placeItems: "center", background: "#000", color: "#fff", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 24 }}>
        <div>
          <p style={{ letterSpacing: "0.12em", textTransform: "uppercase", fontSize: 12, opacity: 0.6 }}>Builder House ’27</p>
          <h1 style={{ fontSize: 40, letterSpacing: "-0.04em", margin: "12px 0" }}>Houston, we have a problem.</h1>
          <p style={{ opacity: 0.7, marginBottom: 24 }}>The site hit an unexpected error.</p>
          <button
            type="button" onClick={reset}
            style={{ height: 48, padding: "0 22px", borderRadius: 12, border: "1px solid #0d5cb8", color: "#fff", fontSize: 16, cursor: "pointer", background: "linear-gradient(180deg,#4ea3ff,#1369d2)" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
