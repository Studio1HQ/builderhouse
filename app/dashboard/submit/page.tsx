import { Card, PageHead, Pill } from "@/components/dash/ui";
import { EVENT } from "@/lib/event";

export default function Submit() {
  return (
    <div className="dp">
      <PageHead eyebrow="Round 1" title="Submit project" sub="Submissions open when Round 1 starts. You can preview the form now.">
        <Pill tone="lock">Opens in Round 1</Pill>
      </PageHead>
      <Card>
        <form className="dform" aria-disabled="true">
          <fieldset disabled className="dform-grid">
            <label className="f"><span className="f-l">Project name</span><input className="field" placeholder="e.g. Orbit Notes" /></label>
            <label className="f"><span className="f-l">Domain</span>
              <select className="field" defaultValue=""><option value="" disabled>Choose…</option>{EVENT.domains.map((d) => <option key={d.name}>{d.name}</option>)}</select>
            </label>
            <label className="f"><span className="f-l">Repository URL</span><input className="field" placeholder="https://github.com/team/project" /></label>
            <label className="f"><span className="f-l">Live demo URL</span><input className="field" placeholder="https://…" /></label>
            <label className="f"><span className="f-l">Demo video (≤ 3 min)</span><input className="field" placeholder="YouTube / Loom link" /></label>
            <label className="f"><span className="f-l">Pitch deck</span><input className="field" placeholder="Link to slides" /></label>
            <label className="f span2"><span className="f-l">What did you build?</span><textarea className="field" rows={5} placeholder="Problem, solution, how it works, what's next." /></label>
          </fieldset>
          <div className="dform-foot">
            <span className="dsmall">Only the team captain can submit. You can edit until the Round 1 deadline.</span>
            <button className="btn btn-primary" type="button" disabled>Submit project</button>
          </div>
        </form>
      </Card>
    </div>
  );
}
