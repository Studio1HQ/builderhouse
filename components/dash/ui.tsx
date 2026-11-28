import { PixelIcon } from "@/components/Sprites";

export function PageHead({ title, sub, children }: { eyebrow?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="dp-head">
      <div>
        <h1 className="dp-title">{title}</h1>
        {sub && <p className="dp-sub">{sub}</p>}
      </div>
      {children && <div className="dp-actions">{children}</div>}
    </div>
  );
}

export function Card({ title, icon, children, className = "", action }: { title?: string; icon?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={`dc ${className}`}>
      {title && (
        <header className="dc-h">
          <span className="dc-t">{icon && <PixelIcon name={icon} className="dc-ico" />}{title}</span>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Pill({ children, tone = "soon" }: { children: React.ReactNode; tone?: "soon" | "live" | "done" | "lock" }) {
  return <span className={`dpill ${tone}`}><i aria-hidden="true" />{children}</span>;
}

export function Progress({ value, label }: { value: number; label?: string }) {
  const seg = 20;
  return (
    <div className="dprog" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      {Array.from({ length: seg }).map((_, i) => <i key={i} className={i < Math.round(value * seg) ? "on" : ""} />)}
    </div>
  );
}

export function Empty({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="dempty">
      <span className="dempty-ico"><PixelIcon name={icon} className="dc-ico" /></span>
      <b>{title}</b>
      <p>{body}</p>
    </div>
  );
}
