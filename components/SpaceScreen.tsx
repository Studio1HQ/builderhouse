import Link from "next/link";
import PixelStars from "@/components/PixelStars";
import PixelPlanet from "@/components/PixelPlanet";
import PixelLogo from "@/components/PixelLogo";
import { PixelSun } from "@/components/socials/SocialArt";
import { MilkyWay } from "@/components/dash/HandbookCover";

/**
 * Full-screen deep-space layout for 404, error and other fallback screens:
 * the solar system from the social kit (a big pixel Sun in the corner, planets arcing away from it).
 */
const LIGHT: [number, number, number] = [0.55, 0.5, 0.67]; // lit from the Sun (upper right)

export default function SpaceScreen({ code, title, body, children }: { code?: string; title: string; body: string; children?: React.ReactNode }) {
  return (
    <main className="space-screen">
      <div className="ss-sky" aria-hidden="true">
        <div className="auth-stars"><PixelStars density={1} /></div>
        <div className="ss-milky"><MilkyWay /></div>
        <div className="ss-sun"><PixelSun cells={150} className="ss-px" /></div>
        <div className="ss-pl ss-mercury"><PixelPlanet kind="mercury" cells={14} speed={0.3} light={LIGHT} className="px" /></div>
        <div className="ss-pl ss-venus"><PixelPlanet kind="venus" cells={20} speed={0.12} light={LIGHT} className="px" /></div>
        <div className="ss-pl ss-earth"><PixelPlanet kind="earth" cells={26} speed={0.06} viewLat={18} startLon={20} light={LIGHT} className="px" /></div>
        <div className="ss-pl ss-mars"><PixelPlanet kind="mars" cells={18} speed={0.25} light={LIGHT} className="px" /></div>
        <div className="ss-pl ss-jupiter"><PixelPlanet kind="jupiter" cells={48} speed={0.16} light={LIGHT} className="px" /></div>
        <div className="ss-pl ss-saturn"><PixelPlanet kind="saturn" cells={46} speed={0.15} tilt={-0.3} light={LIGHT} className="px" /></div>
        <div className="ss-pl ss-uranus"><PixelPlanet kind="uranus" cells={20} speed={0.16} light={LIGHT} className="px" /></div>
      </div>
      <header className="auth-head container">
        <Link href="/" prefetch={false} aria-label="Builder House home"><PixelLogo className="brand-logo" /></Link>
      </header>
      <div className="ss-body">
        {code && <span className="ss-code" aria-hidden="true">{code}</span>}
        <h1 className="ss-title">{title}</h1>
        <p className="ss-text">{body}</p>
        <div className="ss-cta">{children}</div>
      </div>
    </main>
  );
}
