export default function Loading() {
  return (
    <div className="boot" role="status" aria-label="Loading">
      <span className="boot-label">Launching</span>
      <span className="boot-bar" aria-hidden="true">{Array.from({ length: 12 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.08}s` }} />)}</span>
    </div>
  );
}
