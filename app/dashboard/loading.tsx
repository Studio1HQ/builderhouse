/** Instant skeleton while a dashboard page loads (keeps navigation feeling immediate). */
export default function Loading() {
  return (
    <div className="dp dskel" aria-busy="true" aria-label="Loading">
      <div className="dskel-head"><span className="dskel-b" style={{ width: 260, height: 34 }} /><span className="dskel-b" style={{ width: 380, height: 14 }} /></div>
      <div className="dgrid g4">{[0, 1, 2, 3].map((i) => <div key={i} className="dc dskel-card"><span className="dskel-b" style={{ width: "40%" }} /><span className="dskel-b" style={{ width: "70%", height: 22 }} /></div>)}</div>
      <div className="dgrid g-main">
        <div className="dc dskel-card dskel-tall">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="dskel-b" style={{ width: `${80 - i * 8}%` }} />)}</div>
        <div className="dc dskel-card dskel-tall">{[0, 1, 2].map((i) => <span key={i} className="dskel-b" style={{ width: `${70 - i * 10}%` }} />)}</div>
      </div>
    </div>
  );
}
