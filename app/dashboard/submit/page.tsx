import { Card, PageHead, Pill } from "@/components/dash/ui";
import { EVENT } from "@/lib/event";
import { ReqStar } from "@/components/TeamSignup";

export default function Submit() {
  return (
    <div className="dp">
      <PageHead eyebrow="Round 1" title="Submit project" sub="Submissions open when Round 1 starts. You can preview the form now.">
        <Pill tone="lock">Opens in Round 1</Pill>
      </PageHead>
      <Card>
        <form className="dform" aria-disabled="true">
          <fieldset disabled className="dform-grid">
            <label className="f"><span className="f-l">Project name <ReqStar /></span><input className="field" required placeholder="e.g. Orbit Notes" /></label>
            <label className="f"><span className="f-l">Domain <ReqStar /></span>
              <select className="field" required defaultValue=""><option value="" disabled>Choose a domain…</option>{EVENT.domains.map((d) => <option key={d.name}>{d.name}</option>)}</select>
            </label>
            <label className="f"><span className="f-l">Repository URL <ReqStar /></span><input className="field" type="url" required placeholder="https://github.com/team/project" /></label>
            <label className="f"><span className="f-l">Live demo URL <span className="f-opt">Optional</span></span><input className="field" type="url" placeholder="https://…" /></label>
            <label className="f"><span className="f-l">Demo video (≤ 3 min) <span className="f-opt">Optional</span></span><input className="field" type="url" placeholder="YouTube / Loom link" /></label>
            <label className="f"><span className="f-l">Pitch deck <span className="f-opt">Optional</span></span><input className="field" type="url" placeholder="Link to slides" /></label>
            <label className="f span2"><span className="f-l">Documentation <span className="f-opt">Optional</span></span><input className="field" type="url" placeholder="Link to README, Notion or docs site" /></label>
            <label className="f span2"><span className="f-l">What did you build? <ReqStar /></span><textarea className="field" required rows={5} placeholder="Problem, solution, how it works, what's next." /></label>
          </fieldset>
          <div className="dform-foot">
            <span className="dsmall"><ReqStar /> Required. Only the team captain can submit, and you can edit until the Round 1 deadline.</span>
            <button className="btn btn-primary" type="button" disabled>Submit project</button>
          </div>
        </form>
      </Card>
    </div>
  );
}
