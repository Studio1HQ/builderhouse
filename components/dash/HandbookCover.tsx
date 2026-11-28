import PixelLogo from "@/components/PixelLogo";
import PixelPlanet from "@/components/PixelPlanet";

/** Handbook cover art (flip-book + PDF): deep space, a rising pixel Earth, both logos. */
export function HandbookCover() {
  return (
    <div className="hbc">
      <div className="hbc-stars" aria-hidden="true"><i className="a" /><i className="b" /><i className="c" /></div>
      <div className="hbc-top">
        <span className="hbc-kicker">Edition ’27</span>
        <span className="hbc-kicker">Kolkata · West Bengal</span>
      </div>
      <div className="hbc-main">
        <PixelLogo variant="stacked" className="hbc-logo" />
        <span className="hbc-rule" aria-hidden="true" />
        <span className="hbc-title">The Builder Handbook</span>
        <span className="hbc-sub">Everything you need from registration to demo day.</span>
      </div>
      <div className="hbc-earth" aria-hidden="true">
        <PixelPlanet kind="earth" cells={120} speed={0.04} viewLat={18} startLon={20} light={[-0.3, 0.82, 0.48]} className="px" />
      </div>
      <div className="hbc-foot">
        <span>Presented by</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="hbc-s1" />
      </div>
    </div>
  );
}

export function HandbookBack() {
  return (
    <div className="hbc hbc-back">
      <div className="hbc-stars" aria-hidden="true"><i className="a" /><i className="b" /><i className="c" /></div>
      <div className="hbc-main">
        <PixelLogo year className="hbc-logo-sm" />
        <span className="hbc-title hbc-title-sm">See you on the launch pad.</span>
        <span className="hbc-sub">Questions? Reach the crew from your dashboard.</span>
      </div>
      <div className="hbc-foot">
        <span>A Studio1 event</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studio1-logo-dark.svg" alt="Studio1" className="hbc-s1" />
      </div>
    </div>
  );
}

/** Running header for inner pages: Builder House mark left, Studio1 logo right. */
export function HandbookRunHead() {
  return (
    <div className="fb-run">
      <PixelLogo className="fb-run-logo" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/studio1-logo.svg" alt="Studio1" className="fb-run-s1" />
    </div>
  );
}
