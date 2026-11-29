import Link from "next/link";
import PixelStars from "@/components/PixelStars";
import PixelPlanet from "@/components/PixelPlanet";
import PixelLogo from "@/components/PixelLogo";
import { Astronaut } from "@/components/Sprites";

/** Full-screen deep-space layout shared by 404, error and other fallback screens. */
export default function SpaceScreen({ code, title, body, children }: { code?: string; title: string; body: string; children?: React.ReactNode }) {
  return (
    <main className="space-screen">
      <div className="auth-stars"><PixelStars density={1} /></div>
      <div className="obj ss-moon"><PixelPlanet kind="moon" cells={26} speed={0.05} className="px" /></div>
      <header className="auth-head container">
        <Link href="/" prefetch={false} aria-label="Builder House home"><PixelLogo className="brand-logo" /></Link>
      </header>
      <div className="ss-body">
        <Astronaut className="px ss-astro" />
        {code && <span className="ss-code" aria-hidden="true">{code}</span>}
        <h1 className="ss-title">{title}</h1>
        <p className="ss-text">{body}</p>
        <div className="ss-cta">{children}</div>
      </div>
    </main>
  );
}
