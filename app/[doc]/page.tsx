import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PixelLogo from "@/components/PixelLogo";
import PixelStars from "@/components/PixelStars";
import PixelPlanet from "@/components/PixelPlanet";
import { MilkyWay } from "@/components/dash/HandbookCover";
import { DOCS, getDoc, isComingSoon } from "@/lib/docs";

export const dynamicParams = false; // unknown slugs → 404
export function generateStaticParams() {
  return DOCS.map((d) => ({ doc: d.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const d = getDoc((await params).doc);
  if (!d) return {};
  // a "Coming soon" page has nothing worth indexing yet
  return isComingSoon(d) ? { title: d.title, description: "Coming soon.", robots: { index: false, follow: true } } : { title: d.title, description: d.summary };
}

/** Guidelines & policies: one document per page, centred, over a quiet galaxy backdrop. */
export default async function DocPage({ params }: { params: Promise<{ doc: string }> }) {
  const doc = getDoc((await params).doc);
  if (!doc) notFound();
  const others = DOCS.filter((d) => d.slug !== doc.slug);
  const soon = isComingSoon(doc);
  return (
    <div className="docp">
      <div className="docp-sky" aria-hidden="true">
        <div className="docp-stars"><PixelStars density={0.7} /></div>
        <div className="docp-milky"><MilkyWay /></div>
        <div className="docp-pl docp-saturn"><PixelPlanet kind="saturn" cells={30} speed={0} tilt={-0.24} className="px" /></div>
        <div className="docp-pl docp-jupiter"><PixelPlanet kind="jupiter" cells={34} speed={0} className="px" /></div>
        <div className="docp-pl docp-moon"><PixelPlanet kind="moon" cells={18} speed={0} className="px" /></div>
        <div className="docp-pl docp-mars"><PixelPlanet kind="mars" cells={12} speed={0} className="px" /></div>
      </div>
      <header className="docp-head container">
        <div className="docp-brand">
          <Link href="/" prefetch={false} aria-label="Builder House home"><PixelLogo year className="brand-logo" /></Link>
          <span className="docp-by">by</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <a href="https://studio1hq.com" target="_blank" rel="noopener noreferrer" aria-label="Studio1"><img src="/studio1-logo-dark.svg" alt="Studio1" className="docp-s1" /></a>
        </div>
        <Link href="/" prefetch={false} className="auth-back">Back to site</Link>
      </header>
      <main className="container docp-main">
        <article className="docp-body">
          <span className="docp-kicker">{doc.group}</span>
          <h1>{doc.title}</h1>
          <p className="docp-sum">{soon ? "Coming soon." : doc.summary}</p>
          {!soon && doc.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.p?.map((t, i) => <p key={i}>{t}</p>)}
              {s.list && <ul>{s.list.map((t, i) => <li key={i}>{t}</li>)}</ul>}
            </section>
          ))}
          <nav className="docp-more" aria-label="Other guidelines and policies">
            <span>Also read</span>
            <div>{others.map((d) => <Link key={d.slug} href={`/${d.slug}`}>{d.title}</Link>)}</div>
          </nav>
          <p className="docp-foot">Builder House 2027 · Kolkata&apos;s flagship hackathon · Organized by Studio1</p>
        </article>
      </main>
    </div>
  );
}
