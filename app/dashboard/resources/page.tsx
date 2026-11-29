import Link from "next/link";
import { PageHead, Pill } from "@/components/dash/ui";
import { PixelIcon } from "@/components/Sprites";
import { isReleased, releaseLabel, type ReleaseKey } from "@/lib/releases";
import { DISCORD_URL } from "@/lib/site";

// Re-render every 5 minutes so groups unlock on schedule while staying cached and fast.
export const revalidate = 300;

// Server component: links for locked groups are never sent to the browser until
// their release date (see lib/releases.ts), so they can't be found via DevTools.
type Item = { icon: string; t: string; d: string; meta: string; href?: string };
type Group = { key: ReleaseKey | "open"; title: string; sub: string; items: Item[] };

const GROUPS: Group[] = [
  {
    key: "resources", title: "Build kits", sub: "Start from a solid base, not a blank file.",
    items: [
      { icon: "build", t: "Starter templates", d: "Next.js app, Python AI agent and smart-contract boilerplates, wired up and ready to fork.", meta: "GitHub · 3 repos", href: "#" },
      { icon: "upload", t: "Pitch deck template", d: "A 6-slide deck in the Builder House style: problem, solution, demo, stack, impact, team.", meta: "PPTX + Google Slides", href: "#" },
      { icon: "book", t: "README template", d: "The structure judges look for, with setup, architecture and demo sections.", meta: "Markdown", href: "#" },
      { icon: "grid", t: "Brand & design kit", d: "Builder House 2027 and Studio1 logos, pixel assets, colours and type.", meta: "ZIP · Figma", href: "#" },
    ],
  },
  {
    key: "credits", title: "API credits & perks", sub: "Partner credits for every registered team. Amounts are announced with partners.",
    items: [
      { icon: "ai", t: "AI model credits", d: "Credits for LLM and multimodal APIs to power agents, copilots and RAG apps.", meta: "Per team", href: "#" },
      { icon: "globe", t: "Cloud & hosting", d: "Hosting, serverless and storage credits to ship your demo to a real URL.", meta: "Per team", href: "#" },
      { icon: "shield", t: "Database & auth", d: "Managed Postgres, auth and edge functions so you don't build plumbing.", meta: "Per team", href: "#" },
      { icon: "web3", t: "Web3 infra", d: "RPC endpoints, testnet faucets and indexer access for onchain builds.", meta: "Per team", href: "#" },
    ],
  },
  {
    key: "open", title: "Support", sub: "Need help? Open a ticket on Discord and the crew will pick it up.",
    items: [
      { icon: "discord", t: "Open a support ticket", d: "Stuck on registration, your team or your build? Open a ticket in the Builder House Discord and a crew member replies there.", meta: DISCORD_URL ? "Discord · Tickets" : "Discord link shared soon", href: DISCORD_URL || undefined },
      { icon: "trophy", t: "Judging rubric", d: "Exactly how projects are scored: impact, depth, design and demo.", meta: "Handbook · Ch. 5", href: "/dashboard/handbook" },
      { icon: "team", t: "Mentor office hours", d: "1:1 slots with mentors open with Round 1. Bring a blocker, leave with a plan.", meta: "Opens with Round 1" },
      { icon: "check", t: "Code of conduct", d: "How we keep the house welcoming for everyone.", meta: "Handbook · Ch. 6", href: "/dashboard/handbook" },
    ],
  },
];

export default function Resources() {
  return (
    <div className="dp">
      <PageHead title="Resources" sub="Kits, credits and support for your build. Locked items unlock automatically on their release date." />
      {GROUPS.map((grp) => {
        const open = grp.key === "open" || isReleased(grp.key);
        return (
          <section key={grp.title} className="rgroup" id={grp.key === "open" ? "support" : undefined}>
            <header className="rgroup-h">
              <div><h2>{grp.title}</h2><p>{grp.sub}</p></div>
              {grp.key !== "open" && (open ? <Pill tone="done">Available</Pill> : <Pill tone="lock">{`Unlocks ${releaseLabel(grp.key)}`}</Pill>)}
            </header>
            <div className="rgrid">
              {grp.items.map((r) => {
                const href = open ? r.href : undefined; // locked: no link in the HTML at all
                const body = (
                  <>
                    <div className="rcard-top">
                      <span className="dres-ico"><PixelIcon name={r.icon} className="dc-ico" /></span>
                      {!open && <span className="rlock" aria-label="Locked"><svg viewBox="0 0 7 8" shapeRendering="crispEdges" aria-hidden="true"><path d="M2 0h3v1H2zM1 1h1v2H1zM5 1h1v2H5zM0 3h7v5H0z" fill="currentColor" /><path d="M3 5h1v1H3z" fill="#1a0d0b" /></svg>Locked</span>}
                    </div>
                    <b>{r.t}</b>
                    <p className="dmuted">{r.d}</p>
                    <div className="rcard-foot">
                      <span className="rmeta">{r.meta}</span>
                      {href ? <span className="dlink">Open</span> : null}
                    </div>
                  </>
                );
                if (href?.startsWith("http")) return (
                  <a key={r.t} href={href} target="_blank" rel="noopener noreferrer" className={`rcard ${r.icon === "discord" ? "rcard-discord" : ""}`}>{body}</a>
                );
                return href ? (
                  <Link key={r.t} href={href} className={`rcard ${open ? "" : "is-locked"}`}>{body}</Link>
                ) : (
                  <div key={r.t} className={`rcard ${open ? "" : "is-locked"}`}>{body}</div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
