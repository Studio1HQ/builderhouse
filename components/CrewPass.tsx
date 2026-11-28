import PixelLogo from "@/components/PixelLogo";
import PixelStudio1 from "@/components/PixelStudio1";
import { Portrait } from "@/components/Sprites";

/**
 * Collectible crew pass (trading-card style) with the Builder House logo.
 * `avatar` 0 = male portrait, 1 = female portrait. `bg` sets the photo tile colour.
 */
export default function CrewPass({
  name = "Your Name", team = "Your team", role = "Dev", avatar = 0, bg = "#ff9b4d", photo = null,
}: { name?: string; team?: string; role?: string; avatar?: number; bg?: string; photo?: string | null }) {
  return (
    <div className="pass2">
      <div className="p2-top">
        <PixelLogo year className="p2-logo" />
        <span className="p2-lvl">{role}</span>
      </div>
      <div className="p2-art" style={{ background: bg }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" className="p2-photo" />
        ) : (
          <Portrait v={avatar} ink="#0b0b0f" paper="#f6f1e7" className="px p2-portrait" />
        )}
      </div>
      <div className="p2-meta">
        <span>Crew pass</span>
        <span>Kolkata · ’27</span>
      </div>
      <div className="p2-name">{name}</div>
      <div className="p2-team"><span>Team</span>{team}</div>
      <div className="p2-foot">
        <PixelStudio1 color="#1a0f06" markColor="#1a0f06" className="p2-s1" />
        <span className="p2-badge">2027</span>
      </div>
    </div>
  );
}
