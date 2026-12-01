import { PageHead, Pill } from "@/components/dash/ui";
import TrackGlyph, { TRACK_COLORS } from "@/components/TrackGlyph";
import { TRACKS } from "@/lib/tracks";

const LOCK = ["..###..", ".#...#.", ".#...#.", "#######", "###.###", "###.###", "#######"];
function Lock() {
  return (
    <svg viewBox="0 0 7 7" shapeRendering="crispEdges" className="pb-lock" aria-hidden="true">
      {LOCK.flatMap((r, y) => [...r].map((c, x) => (c === "#" ? <rect key={`${x}${y}`} x={x} y={y} width={1.02} height={1.02} fill="currentColor" /> : null)))}
    </svg>
  );
}

export default function Problems() {
  return (
    <div className="dp">
      <PageHead eyebrow="Offline finale" title="Problem statements" sub={TRACKS.length ? "Each domain gets its own brief, revealed on-site at the start of Round 2." : "Domains are announced soon. Each one gets its own brief, revealed on-site at the start of Round 2."} />
      <div className="dgrid g2 pb-grid">
        {TRACKS.length === 0 && (
          <section className="dc pb pb-0">
            <header className="pb-head">
              <div className="pb-titles">
                <b>Domains</b>
                <span>Announced soon</span>
              </div>
              <Pill tone="lock">Sealed</Pill>
            </header>
            <p className="dmuted">The domains stay under wraps for now. You&apos;ll see them here, and in your inbox, when they&apos;re announced.</p>
            <div className="pb-sealed">
              <Lock />
              <div>
                <b>Briefs sealed</b>
                <span>Unlock at the offline finale</span>
              </div>
            </div>
          </section>
        )}
        {TRACKS.map((d, i) => (
          <section key={d.name} className={`dc pb pb-${i}`}>
            <header className="pb-head">
              <span className="pb-ico" style={{ background: `${TRACK_COLORS[i % TRACK_COLORS.length]}1f`, boxShadow: `inset 0 0 0 1px ${TRACK_COLORS[i % TRACK_COLORS.length]}55` }}><TrackGlyph icon={d.icon} color={TRACK_COLORS[i % TRACK_COLORS.length]} className="dc-ico pb-glyph" /></span>
              <div className="pb-titles">
                <b>{d.name}</b>
                <span>Domain {String(i + 1).padStart(2, "0")}</span>
              </div>
              <Pill tone="lock">Sealed</Pill>
            </header>
            <p className="dmuted">{d.blurb}</p>
            <div className="pb-sealed">
              <Lock />
              <div>
                <b>Brief sealed</b>
                <span>Unlocks at the offline finale</span>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
