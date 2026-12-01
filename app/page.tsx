import Link from "next/link";
import PixelPlanet from "@/components/PixelPlanet";
import PixelStars from "@/components/PixelStars";
import ScrollFX from "@/components/ScrollFX";
import PrizeCounter from "@/components/PrizeCounter";
import JsonLd from "@/components/JsonLd";
import ScrollFlyer from "@/components/ScrollFlyer";
import SpaceRift from "@/components/SpaceRift";
import TrackGlyph, { TRACK_COLORS } from "@/components/TrackGlyph";
import StageGlyph, { STAGE_COLORS } from "@/components/StageGlyph";
import { LiveAstronaut, LiveSatellite } from "@/components/LiveSprites";
import Preloader from "@/components/Preloader";
import Paraglider from "@/components/Paraglider";
import MobileNav from "@/components/MobileNav";
import { DISCORD_URL, LEGAL_NAME } from "@/lib/site";
import Reveal from "@/components/Reveal";
import PixelLogo from "@/components/PixelLogo";
import TypeChip from "@/components/TypeChip";
import Waitlist from "@/components/Waitlist";
import MusicPlayer from "@/components/MusicPlayer";
import { PixelCloud, Sun, grassTile, soilTile } from "@/components/PixelArt";
import {
  BlackHole, Bird, Bush, Helicopter, Plane, CardFx, Cyclist, Hills, Person, PixelIcon, Pine, Rocket, Silhouette, Tree,
} from "@/components/Sprites";
import { EVENT, SOON } from "@/lib/event";
import { REGISTRATION_OPEN } from "@/lib/launch";
import { DOCS } from "@/lib/docs";
import { TRACKS } from "@/lib/tracks";

// Domains (tracks) only appear once revealed; see lib/tracks.ts.
const NAV: [string, string][] = [
  ["About", "#about"],
  ["Timeline", "#timeline"],
  ...(TRACKS.length ? [["Domains", "#domains"] as [string, string]] : []),
  ["Team", "#team"],
  ["Sponsors", "#sponsors"],
  ["FAQ", "#faq"],
];

function ByStudio1({ className = "" }: { className?: string }) {
  return (
    <span className={`by ${className}`}>
      <span className="by-label">by</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/studio1-logo-dark.svg" alt="Studio1" className="by-logo" width={100} height={24} />
    </span>
  );
}

function SoonChip({ light = false }: { light?: boolean }) {
  return (
    <span className={`chip ${light ? "chip-light" : ""}`}>
      <span className="chip-dot" aria-hidden="true" />
      {SOON}
    </span>
  );
}

function Head({ eyebrow, title, soon, light }: { eyebrow: string; title: string; soon?: boolean; light?: boolean }) {
  return (
    <Reveal className="section-head">
      <div className="head-row">
        <p className="eyebrow">{eyebrow}</p>
        {soon && <SoonChip light={light} />}
      </div>
      <h2 className="h2">{title}</h2>
    </Reveal>
  );
}

function PeopleGrid({ people, light = false, offset = 0, label }: { people: { name: string; role: string; org?: string }[]; light?: boolean; offset?: number; label: string }) {
  return (
    <div className="people">
      {people.map((p, i) => (
        <Reveal key={i} delay={i * 70} className={`person ${light ? "person-light" : ""}`}>
          <span className="avatar">
            <Silhouette v={(i + offset) % 2} className="px avatar-px" />
          </span>
          <span className="person-meta">
            <span className="person-row">
              <span className="person-name">{p.name || "To be announced"}</span>
              {!p.name && <span className="soon-pill"><i aria-hidden="true" />Soon</span>}
            </span>
            <span className="person-role">{p.role || label}</span>
          </span>
        </Reveal>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd />
      <Preloader />
      <ScrollFX />

      <header className="nav">
        <div className="container nav-inner">
          <a href="#top" className="brand" aria-label={`${EVENT.name} home`}>
            <PixelLogo className="brand-logo" />
          </a>
          <nav className="nav-links" aria-label="Primary">
            {NAV.map(([l, h]) => <a key={h} href={h}>{l}</a>)}
          </nav>
          <div className="nav-right">
            <MusicPlayer />
            {REGISTRATION_OPEN ? (
              <>
                <Link href="/login" className="nav-login">Log in</Link>
                <Link href="/signup" className="btn btn-primary btn-sm">Register</Link>
              </>
            ) : (
              <a href="#updates" className="btn btn-primary btn-sm nav-soon"><span className="nav-soon-l">Join the waitlist</span><span className="nav-soon-s" aria-hidden="true">Waitlist</span></a>
            )}
            <MobileNav links={NAV} open={REGISTRATION_OPEN} discord={DISCORD_URL} />
          </div>
        </div>
      </header>

      <aside className="altimeter" aria-hidden="true">
        <span className="alt-label" id="alt-label">Orbit</span>
        <span className="alt-track"><span className="alt-marker" id="alt-marker" /></span>
        <span className="alt-value" id="alt-value">400 km</span>
      </aside>

      <main id="top" className="world">
        <div className="world-stars"><PixelStars density={1.2} /></div>

        {/* ============ 1. HERO — deep space ============ */}
        <section className="sec hero" data-tone="dark" data-layer="Orbit">
          <div className="obj h-saturn"><div data-parallax="0.32"><PixelPlanet kind="saturn" cells={34} speed={0.15} tilt={-0.24} className="px planet-saturn" /></div></div>
          <div className="obj h-neptune"><div data-parallax="0.18"><PixelPlanet kind="neptune" cells={14} speed={0.2} className="px planet-neptune-sm" /></div></div>
          <div className="obj h-mercury"><div data-parallax="0.12"><PixelPlanet kind="mercury" cells={10} speed={0.3} className="px planet-xs" /></div></div>
          <div className="obj h-venus"><div data-parallax="0.16"><PixelPlanet kind="venus" cells={14} speed={0.12} className="px planet-sm" /></div></div>
          <div className="obj h-uranus"><div data-parallax="0.22"><PixelPlanet kind="uranus" cells={16} speed={0.16} tilt={1.4} className="px planet-md" /></div></div>
          <div className="obj h-pluto"><div data-parallax="0.3"><PixelPlanet kind="pluto" cells={8} speed={0.1} className="px planet-xxs" /></div></div>
          <div className="obj h-jupiter"><div data-parallax="0.26"><PixelPlanet kind="jupiter" cells={46} speed={0.16} tilt={0.06} className="px planet-jupiter" /></div></div>
          <div className="obj h-mars"><div data-parallax="0.4"><PixelPlanet kind="mars" cells={16} speed={0.25} className="px planet-mars" /></div></div>
          <div className="obj h-astro"><div data-parallax="0.5"><LiveAstronaut className="px astro float-spin" /></div></div>

          <div className="container hero-copy">
            <TypeChip lines={["Studio1's first-ever hackathon", "Kolkata · 2027", "Registrations opening soon"]} />
            <div className="title-block">
              <h1 className="hero-title">{EVENT.name.toLowerCase()} {EVENT.year}</h1>
              {/* phones: drains the colour out of the inverted title, so it reads white on the sky and dark over planets */}
              <span className="hero-title hero-title-mono" aria-hidden="true">{EVENT.name.toLowerCase()} {EVENT.year}</span>
              <ByStudio1 className="hero-by" />
            </div>
            <p className="hero-lede">Studio1&apos;s first-ever hackathon, and an open house for anyone who loves to build.<span className="lede-more"> Bring an idea, find your crew, learn from people who&apos;ve shipped, and make something real.</span> Come build with us.</p>
            <div className="hero-cta">
              {REGISTRATION_OPEN
                ? <Link href="/signup" className="btn btn-primary">Register now</Link>
                : <a href="#updates" className="btn btn-primary">Join the waitlist</a>}
              <a href="#about" className="btn btn-glass">Explore</a>
            </div>
          </div>

          <div className="earth-stage">
            <div className="earth-wrap">
              <PixelPlanet kind="earth" cells={170} speed={0.045} viewLat={22} startLon={-15} light={[-0.25, 0.93, 0.27]} className="px earth" label="Pixel art Earth" />
            </div>
            <div className="obj h-moon"><div data-parallax="0.12"><PixelPlanet kind="moon" cells={26} speed={0.05} className="px planet-moon" /></div></div>
            <div className="orbit-path" aria-hidden="true">
              <div className="orbit-x"><div className="orbit-y"><LiveSatellite className="px sat-orbit" /></div></div>
            </div>
          </div>
        </section>

        {/* ============ 2. ABOUT — orbit ============ */}
        <section id="about" className="sec about" data-tone="dark" data-layer="Orbit">
          <div className="obj a-bh"><div data-parallax="0.18"><BlackHole className="px bh-small" /></div></div>
          <div className="obj a-astro"><div data-parallax="0.3"><LiveAstronaut className="px astro-2 tumble" /></div></div>
          <div className="obj a-sat"><LiveSatellite className="px sat-cross" /></div>

          <div className="container">
            <div className="about-grid">
              <Reveal>
                <p className="eyebrow">About</p>
                <h2 className="h2">{EVENT.about.title}</h2>
              </Reveal>
              <Reveal delay={100}>
                <p className="about-body">{EVENT.about.body}</p>
              </Reveal>
            </div>
            <div className="facts-grid">
              {EVENT.about.facts.map((f, i) => (
                <Reveal key={f.k} delay={i * 80} className="glass fact fx-card">
                  <CardFx />
                  <span className="fact-icon"><PixelIcon name={f.icon} className="fact-px" /></span>
                  <span className="fact-k">{f.k}</span>
                  <span className="fact-v">{f.v}</span>
                </Reveal>
              ))}
            </div>
            <div className="prize-row">
              <PrizeCounter value={EVENT.prizePool} suffix={EVENT.prizePool ? "+" : ""} label="Prize pool" sub="In credits, goodies, swag, certificates and prizes"
                perks={[
                  EVENT.prizePool
                    ? { icon: "coins", t: "Cash & credits", d: "Cash prizes and partner credits", color: "#ffc531" }
                    : { icon: "coins", t: "Surprise, surprise", d: "Paid in Studio1 coins, for now", color: "#ffc531" },
                  { icon: "gift", t: "Goodies & swag", d: "Tees, stickers and builder kits", color: "#ff6fa8" },
                  { icon: "cert", t: "Certificates", d: "Verifiable, with rank badges", color: "#5aa9ff" },
                ]} />
            </div>
          </div>
        </section>

        {/* ============ 3. TIMELINE — outer space ============ */}
        <section id="timeline" className="sec timeline-sec" data-tone="dark" data-layer="Thermosphere">
          <div className="obj t-bh"><div data-parallax="0.18"><BlackHole className="px blackhole" /></div></div>
          <div className="obj t-neptune"><div data-parallax="0.22"><PixelPlanet kind="neptune" cells={22} speed={0.2} className="px planet-neptune" /></div></div>
          <div className="obj obj-rocket-fly"><Rocket className="px rocket-fly" /></div>

          <div className="container narrow">
            <Head eyebrow="Timeline" title="What's ahead." soon />
            <ol className="timeline">
              {EVENT.timeline.map((t, i) => (
                <Reveal key={t.title} delay={i * 90} className="tl-item">
                  <span className="tl-node" aria-hidden="true" />
                  <div className="glass tl-card">
                    <span className="tl-ico" style={{ boxShadow: `inset 0 0 0 1px ${STAGE_COLORS[t.glyph]}55`, background: `${STAGE_COLORS[t.glyph]}14` }}><StageGlyph i={t.glyph} className="tl-glyph" /></span>
                    <div className="tl-txt">
                      <h3>{t.title}</h3>
                      <p>{t.detail}</p>
                    </div>
                    <span className="tl-when">{t.when}</span>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ============ 4. DOMAINS — atmosphere (hidden until tracks are revealed; Judges takes over the fade) ============ */}
        {TRACKS.length > 0 && (
          <section id="domains" className="sec domains" data-tone="dark" data-layer="Mesosphere">
            <div className="container">
              <Head eyebrow="Domains" title="Pick your arena." />
              <div className="tracks trk-grid">
                {TRACKS.map((t, i) => (
                  <Reveal key={t.name} delay={i * 80} className={`trk trk-c${i}`}>
                    <p className="trk-copy"><strong>{t.name}.</strong> {t.blurb}</p>
                    <TrackGlyph icon={t.icon} color={TRACK_COLORS[i]} className="trk-glyph" />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ============ 5. JUDGES — high sky ============ */}
        <section id="judges" className={`sec judges${TRACKS.length ? "" : " judges-fade"}`} data-tone="dark" data-layer="Stratosphere">
          <div className="obj obj-sun"><div data-parallax="0.15"><Sun className="sun" /></div></div>
          <div className="obj obj-cloud-a"><div data-parallax="0.25"><PixelCloud className="px cloud drift" /></div></div>
          <div className="obj flock f-1"><Bird className="b1" /><Bird className="b2" /><Bird className="b3" /><Bird className="b4" /></div>
          <div className="container">
            <Head eyebrow="Judges" title="Judges panel." soon />
            <PeopleGrid people={EVENT.judges} label="Judge" />
          </div>
        </section>

        {/* ============ 6. MENTORS — sky ============ */}
        <section id="mentors" className="sec mentors" data-tone="dark" data-layer="Stratosphere">
          <div className="obj obj-cloud-b"><div data-parallax="0.4"><PixelCloud variant={1} className="px cloud cloud-sm drift-rev" /></div></div>
          <div className="obj flock f-2"><Bird className="b1" /><Bird className="b2" /><Bird className="b3" /></div>
          <div className="container">
            <Head eyebrow="Mentors" title="Builders who've shipped." soon />
            <PeopleGrid people={EVENT.mentors} offset={1} label="Mentor" />
          </div>
        </section>

        {/* ============ 7. TEAM — low sky ============ */}
        <section id="team" className="sec team" data-tone="light" data-layer="Troposphere">
          <div className="obj obj-cloud-c"><div data-parallax="0.3"><PixelCloud className="px cloud drift" /></div></div>
          <div className="obj flock f-3"><Bird className="b1" /><Bird className="b2" /></div>
          <ScrollFlyer className="flyer fly-plane"><Plane className="px plane-px" /></ScrollFlyer>
          <div className="container">
            <Head eyebrow="Team" title="The crew behind the house." soon light />
            <PeopleGrid people={EVENT.team} light offset={0} label="Crew" />
          </div>
        </section>

        {/* ============ 8. SPONSORS ============ */}
        <section id="sponsors" className="sec sponsors" data-tone="light" data-layer="Sky">
          <div className="obj obj-cloud-d"><div data-parallax="0.18"><PixelCloud variant={1} className="px cloud cloud-sm drift-rev" /></div></div>
          <div className="obj flock f-4"><Bird className="b1" /><Bird className="b2" /><Bird className="b3" /></div>
          <div className="glider g-1" aria-hidden="true"><Paraglider className="px glider-px" v={0} /></div>
          <div className="glider g-2" aria-hidden="true"><Paraglider className="px glider-px" colors={["#1a7fe8", "#5bc0ff"]} v={1} /></div>
          <ScrollFlyer className="flyer fly-heli" dir={-1}><Helicopter className="heli-px" /></ScrollFlyer>
          <div className="container">
            <Head eyebrow="Sponsors & partners" title="Backed by builders." soon light />
            <div className="tiers">
              {EVENT.sponsors.map((t, ti) => (
                <Reveal key={t.tier} delay={ti * 80} className="tier">
                  <span className="tier-label">{t.tier}</span>
                  <div className={`tier-row cols-${Math.min(t.slots, 6)}`}>
                    {Array.from({ length: t.slots }).map((_, i) => (
                      <div key={i} className={`logo-slot ${ti === 0 ? "is-lg" : ""}`}>
                        {t.logos[i] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={t.logos[i]} alt="" />
                        ) : (
                          <span>{SOON}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal className="partner-cta">
              <div className="partner-cta-copy">
                <b>Want your logo up here?</b>
                <span>Sponsors, chapter partners, partners and community partners: tell us about you.</span>
              </div>
              <Link href="/partner" className="btn btn-primary">Apply to partner</Link>
            </Reveal>
          </div>
        </section>

        {/* ============ 8b. WAITLIST (the airlock) ============ */}
        <section id="updates" className="sec newsletter" data-tone="light" data-layer="Sky">
          <div className="container">
            <Reveal className="news-hole">
              <SpaceRift className="hole-cv" />
              <div className="hole-body">
                <div className="news-main">
                  <div className="news-copy">
                    <h2 className="h2">Be first through the airlock.</h2>
                    <p className="news-lede">Join the waitlist. We&apos;ll email you the moment registrations open, with dates and venue.</p>
                  </div>
                  <Waitlist />
                </div>
                <div className="hole-bh" aria-hidden="true" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ============ 9. FAQ — ground ============ */}
        <section id="faq" className="sec ground" data-tone="light" data-layer="Ground">
          <div className="obj obj-cloud-e"><div data-parallax="0.2"><PixelCloud className="px cloud drift" /></div></div>
          <div className="obj flock f-5"><Bird className="b1" /><Bird className="b2" /></div>
          <div className="glider g-3" aria-hidden="true"><Paraglider className="px glider-px" colors={["#7a45ee", "#ffd21f"]} v={2} /></div>
          <div className="container faq-grid">
            <Reveal>
              <p className="eyebrow">FAQ</p>
              <h2 className="h2">Questions, answered.</h2>
            </Reveal>
            <div className="faq glass glass-light">
              {EVENT.faq.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}
                    <svg className="faq-px" viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">
                      <rect x="0" y="3" width="9" height="3" />
                      <rect className="faq-px-v" x="3" y="0" width="3" height="9" />
                    </svg>
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="land" aria-hidden="true">
            <Hills className="hills" />
            <Pine className="px pine p1" />
            <Tree v={1} className="px tree t1" />
            <Pine className="px pine p2" />
            <Tree v={0} className="px tree t2" />
            <Tree v={2} className="px tree t3" />
            <Pine className="px pine p3" />
            <Bush className="px bush u1" />
            <Bush className="px bush u2" />
            <Bush className="px bush u3" />
            <div className="walkers">
              <Person v={0} className="w1" />
              <Person v={1} className="w2" />
              <Person v={2} className="w3" />
              <Person v={3} className="w4" />
              <Person v={1} className="runner r1" />
              <Person v={2} className="runner r2" />
              <Cyclist v={0} className="c1" />
              <Cyclist v={1} className="c2" />
            </div>
            <div className="grass" style={{ backgroundImage: grassTile() }} />
          </div>
        </section>
      </main>

      {/* ============ 10. FOOTER — soil ============ */}
      <footer className="footer" data-tone="dark" style={{ backgroundImage: `linear-gradient(180deg, rgba(18,11,6,0) 0px, rgba(18,11,6,0.55) 70px, #120b06 150px), ${soilTile()}` }}>
        <div className="container">
          <div className="foot-grid">
            <div className="foot-brand">
              <PixelLogo variant="stacked" className="footer-logo" />
              <ByStudio1 />
            </div>
            <nav className="foot-col" aria-label="Event">
              <span className="foot-h">Event</span>
              {NAV.map(([l, h]) => <a key={h} href={h}>{l}</a>)}
            </nav>
            <nav className="foot-col" aria-label="Guidelines">
              <span className="foot-h">Guidelines</span>
              {DOCS.filter((d) => d.group === "Guidelines").map((d) => <Link key={d.slug} href={`/${d.slug}`}>{d.title}</Link>)}
            </nav>
            <nav className="foot-col" aria-label="Legal">
              <span className="foot-h">Legal</span>
              {DOCS.filter((d) => d.group === "Legal").map((d) => <Link key={d.slug} href={`/${d.slug}`}>{d.title}</Link>)}
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© 2027 {LEGAL_NAME} · {EVENT.name} is a {EVENT.host} event</span>
            {DISCORD_URL && <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="foot-discord"><PixelIcon name="discord" className="foot-discord-ico" />Join the Discord</a>}
          </div>
        </div>
      </footer>
    </>
  );
}
