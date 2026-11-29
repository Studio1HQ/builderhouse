import type { Metadata } from "next";
import Link from "next/link";
import PixelLogo from "@/components/PixelLogo";
import PixelStars from "@/components/PixelStars";
import { verifyAward } from "@/lib/awards";
import { CERTS } from "@/lib/certs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Verify certificate", robots: { index: false, follow: false } };

const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** Public check for a certificate ID printed on a Builder House certificate. */
export default async function Verify({ params }: { params: Promise<{ id: string }> }) {
  const id = decodeURIComponent((await params).id).trim().toUpperCase();
  let a: Awaited<ReturnType<typeof verifyAward>> = null, failed = false;
  try { a = await verifyAward(id); } catch { failed = true; }
  const award = a ? CERTS.find((c) => c.kind === a.kind) : null;
  const status = failed ? "error" : !a ? "missing" : a.revoked_at ? "revoked" : "valid";
  return (
    <main className="vfy">
      <div className="vfy-stars" aria-hidden="true"><PixelStars density={1} /></div>
      <Link href="/" prefetch={false} className="vfy-logo" aria-label="Builder House home"><PixelLogo year className="brand-logo" /></Link>
      <section className={`vfy-card is-${status}`}>
        <span className="vfy-k">Certificate verification</span>
        {status === "valid" && a && award && (
          <>
            <h1><span className="vfy-ok" aria-hidden="true">✓</span> Valid certificate</h1>
            <dl>
              <div><dt>Awarded to</dt><dd>{a.name}</dd></div>
              <div><dt>Award</dt><dd style={{ color: award.accent }}>{award.title}</dd></div>
              {a.team_name && <div><dt>Team</dt><dd>{a.team_name}</dd></div>}
              <div><dt>Issued</dt><dd>{day(a.issued_at)}</dd></div>
              <div><dt>Certificate ID</dt><dd className="mono">{a.id}</dd></div>
            </dl>
            <p>Issued by Studio1 for Builder House 2027, Kolkata.</p>
          </>
        )}
        {status === "revoked" && <><h1>Certificate revoked</h1><p>The certificate <span className="mono">{id}</span> was issued but has since been withdrawn by the organisers.</p></>}
        {status === "missing" && <><h1>No certificate found</h1><p>There is no Builder House certificate with the ID <span className="mono">{id || "—"}</span>. Check the ID printed at the bottom of the certificate.</p></>}
        {status === "error" && <><h1>Can&apos;t verify right now</h1><p>Please try again in a minute.</p></>}
      </section>
    </main>
  );
}
