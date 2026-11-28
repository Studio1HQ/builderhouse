import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PixelLogo from "@/components/PixelLogo";
import PixelStars from "@/components/PixelStars";
import { DOCS, getDoc } from "@/lib/docs";

export const dynamicParams = false; // unknown slugs → 404
export function generateStaticParams() {
  return DOCS.map((d) => ({ doc: d.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const d = getDoc((await params).doc);
  return d ? { title: `${d.title} — Builder House 2027`, description: d.summary } : {};
}

export default async function DocPage({ params }: { params: Promise<{ doc: string }> }) {
  const doc = getDoc((await params).doc);
  if (!doc) notFound();
  const groups = ["Guidelines", "Legal"] as const;
  return (
    <div className="docp">
      <div className="docp-stars"><PixelStars density={0.7} /></div>
      <header className="docp-head container">
        <Link href="/" aria-label="Builder House home"><PixelLogo className="brand-logo" /></Link>
        <Link href="/" className="auth-back">Back to site</Link>
      </header>
      <div className="container docp-grid">
        <nav className="docp-nav" aria-label="Guidelines and policies">
          {groups.map((g) => (
            <div key={g}>
              <span className="docp-nav-h">{g}</span>
              {DOCS.filter((d) => d.group === g).map((d) => (
                <Link key={d.slug} href={`/${d.slug}`} className={d.slug === doc.slug ? "on" : ""} aria-current={d.slug === doc.slug ? "page" : undefined}>{d.title}</Link>
              ))}
            </div>
          ))}
        </nav>
        <article className="docp-body">
          <span className="docp-kicker">{doc.group}</span>
          <h1>{doc.title}</h1>
          <p className="docp-sum">{doc.summary}</p>
          {doc.sections.map((s) => (
            <section key={s.h}>
              <h2>{s.h}</h2>
              {s.p?.map((t, i) => <p key={i}>{t}</p>)}
              {s.list && <ul>{s.list.map((t, i) => <li key={i}>{t}</li>)}</ul>}
            </section>
          ))}
          <p className="docp-foot">Builder House 2027 · a hackathon by Studio1</p>
        </article>
      </div>
    </div>
  );
}
