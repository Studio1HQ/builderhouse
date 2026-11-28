"use client";

import { useEffect, useRef, useState } from "react";
import PixelLogo from "@/components/PixelLogo";

type Ch = { id: string; t: string; body: React.ReactNode };

export const CHAPTERS: Ch[] = [
  { id: "welcome", t: "Welcome aboard", body: (
    <>
      <p className="lead">Builder House is a hackathon by Studio1 for people who ship. This handbook is your mission manual. Keep it open during the event.</p>
      <p>Everything here applies to every builder, mentor and judge. If something isn&apos;t covered, ask the crew at the help desk or in the official channels.</p>
    </>
  ) },
  { id: "how", t: "How it works", body: (
    <>
      <p>The hackathon runs in two stages:</p>
      <ol>
        <li><b>Round 1: online sprint.</b> 48 hours to go from idea to a working prototype, from anywhere.</li>
        <li><b>The Cut.</b> Judges review every Round 1 submission. The top 30 teams advance.</li>
        <li><b>Round 2: offline finale.</b> 12 hours in the room. Problem statements are revealed on-site.</li>
      </ol>
    </>
  ) },
  { id: "rounds", t: "Rounds & timeline", body: (
    <>
      <p>Exact dates and times are published on your dashboard when registrations open. Each round has a hard deadline. Late submissions can&apos;t be accepted.</p>
      <p>Check the <b>Round timeline</b> page for live status. We&apos;ll also notify you before every deadline.</p>
    </>
  ) },
  { id: "teams", t: "Teams", body: (
    <>
      <ul>
        <li>Teams have 2 to 4 members. Solo builders can join a team during team matching.</li>
        <li>One captain per team submits on behalf of everyone.</li>
        <li>Team changes are allowed until the Round 1 deadline.</li>
      </ul>
    </>
  ) },
  { id: "judging", t: "Judging criteria", body: (
    <>
      <p>Projects are scored out of 100 across four areas:</p>
      <table className="hb-table">
        <tbody>
          <tr><td>Impact & usefulness</td><td>30</td></tr>
          <tr><td>Technical depth</td><td>30</td></tr>
          <tr><td>Design & usability</td><td>20</td></tr>
          <tr><td>Demo & pitch</td><td>20</td></tr>
        </tbody>
      </table>
      <p>All code must be written during the event. Using open-source libraries and APIs is fine and encouraged.</p>
    </>
  ) },
  { id: "conduct", t: "Code of conduct", body: (
    <>
      <p>Builder House is for everyone. Be kind, be inclusive and respect each other&apos;s work. Harassment of any kind isn&apos;t tolerated and leads to removal from the event.</p>
      <p>Report any concern to a crew member. Reports are handled confidentially.</p>
    </>
  ) },
  { id: "venue", t: "Venue & logistics", body: (
    <>
      <p>The venue, check-in times, Wi-Fi, food and travel details are <b>coming soon</b>. This chapter updates automatically once they&apos;re confirmed.</p>
      <p>What to bring: laptop, charger, ID, and anything you need to be comfortable for 12 hours.</p>
    </>
  ) },
  { id: "help", t: "Help & contact", body: (
    <>
      <p>Stuck? Open a support ticket in the Builder House Discord (the link is in your dashboard under Support) and a crew member will reply there. On-site, visit the help desk or ask a mentor during office hours.</p>
      <p className="hb-sign">See you on the launch pad.<br />The Builder House crew</p>
    </>
  ) },
];

export default function Handbook() {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(CHAPTERS[0].id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? el.scrollTop / max : 0);
      let cur = CHAPTERS[0].id;
      for (const c of CHAPTERS) {
        const sec = document.getElementById(`hb-${c.id}`);
        if (sec && sec.offsetTop - el.scrollTop <= 120) cur = c.id;
      }
      setActive(cur);
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    // deep links like /dashboard/handbook#judging
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(`hb-${hash}`)?.scrollIntoView();
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => document.getElementById(`hb-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="hb">
      <nav className="hb-toc" aria-label="Handbook chapters">
        <span className="hb-toc-h">Contents</span>
        <ol>
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button type="button" className={active === c.id ? "on" : ""} onClick={() => go(c.id)}>
                <span className="hb-n">{String(i + 1).padStart(2, "0")}</span>{c.t}
              </button>
            </li>
          ))}
        </ol>
        <div className="hb-read"><span>Read</span><b>{Math.round(progress * 100)}%</b></div>
      </nav>

      <div className="hb-book">
        <div className="hb-progress" aria-hidden="true"><i style={{ transform: `scaleX(${progress})` }} /></div>
        <div className="hb-scroll" ref={scroller} tabIndex={0} aria-label="Handbook">
          <article className="hb-paper">
            <header className="hb-cover">
              <PixelLogo variant="stacked" className="hb-logo" />
              <span className="hb-cover-t">Builder Handbook</span>
              <span className="hb-cover-s">Edition ’27 · Pre-launch</span>
            </header>
            {CHAPTERS.map((c, i) => (
              <section key={c.id} id={`hb-${c.id}`} className="hb-ch">
                <div className="hb-running"><span>Builder House Handbook</span><span>Chapter {i + 1}</span></div>
                <span className="hb-chno">{String(i + 1).padStart(2, "0")}</span>
                <h2>{c.t}</h2>
                <div className="hb-body">{c.body}</div>
                <div className="hb-folio">— {i + 1} —</div>
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
