import Link from "next/link";
import PixelStars from "@/components/PixelStars";
import PixelPlanet from "@/components/PixelPlanet";
import PixelLogo from "@/components/PixelLogo";
import MusicPlayer from "@/components/MusicPlayer";
import { Astronaut, Satellite } from "@/components/Sprites";

/** Split layout for /login and /signup: pixel-art scene on the left, form on the right. */
/** wide: a wider form column (used by /partner so the whole form fits one laptop screen). */
export default function AuthShell({ title, sub, children, wide }: { title: string; sub: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`auth${wide ? " auth-wide" : ""}`}>
      <aside className="auth-art" aria-hidden="true">
        <div className="auth-stars"><PixelStars density={1.2} /></div>
        <div className="obj aa-saturn"><PixelPlanet kind="saturn" cells={30} speed={0.15} tilt={-0.24} className="px planet-saturn" /></div>
        <div className="obj aa-jupiter"><PixelPlanet kind="jupiter" cells={40} speed={0.16} className="px" /></div>
        <div className="obj aa-moon"><PixelPlanet kind="moon" cells={22} speed={0.05} className="px" /></div>
        <div className="obj aa-astro"><Astronaut className="px float-spin" /></div>
        <div className="obj aa-sat"><Satellite className="px" /></div>
        <div className="aa-earth"><PixelPlanet kind="earth" cells={110} speed={0.05} viewLat={20} startLon={10} light={[-0.3, 0.82, 0.48]} className="px" /></div>
        <Link href="/" prefetch={false} className="aa-logo" aria-label="Builder House home"><PixelLogo className="brand-logo" /></Link>
        <div className="aa-caption">
          <span className="eyebrow">Mission ’27</span>
          <p>Two stages. One house. Build something real.</p>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-top">
          <div className="auth-top-left">
            <Link href="/" prefetch={false} className="auth-logo-top" aria-label="Builder House home"><PixelLogo className="brand-logo" /></Link>
            <MusicPlayer />
          </div>
          <Link href="/" prefetch={false} className="auth-back btn-sm">Back to site</Link>
        </div>
        <div className="auth-inner">
          <h1 className="auth-title">{title}</h1>
          <p className="auth-sub">{sub}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
