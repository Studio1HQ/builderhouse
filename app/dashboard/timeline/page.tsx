import StageGlyph from "@/components/StageGlyph";
import { Card, PageHead, Pill } from "@/components/dash/ui";
import { EVENT } from "@/lib/event";

export default function Timeline() {
  return (
    <div className="dp">
      <PageHead eyebrow="Mission plan" title="Round timeline" sub="Exact dates and times are announced when registrations open." />
      <Card>
        <ol className="dtl dtl-lg">
          {EVENT.timeline.map((t, i) => (
            <li key={t.title} className={i === 0 ? "now" : ""}>
              <span className="dtl-node" aria-hidden="true" />
              <span className="dtl-ico"><StageGlyph i={t.glyph} className="dtl-glyph" /></span>
              <div><b>{t.title}</b><span>{t.detail}</span></div>
              <Pill tone={i === 0 ? "live" : "soon"}>{t.when}</Pill>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
