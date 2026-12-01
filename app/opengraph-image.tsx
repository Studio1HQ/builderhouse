import { ImageResponse } from "next/og";

export const alt = "Builder House 2027 · Kolkata's flagship hackathon by Studio1";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social share card (Open Graph / Twitter / WhatsApp / LinkedIn previews).
export default function OG() {
  const stars = Array.from({ length: 60 }, (_, i) => ({ x: (i * 197) % 1200, y: (i * 113) % 630, s: i % 7 === 0 ? 6 : 3 }));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", background: "#000", color: "#fff", position: "relative" }}>
        {stars.map((st, i) => <div key={i} style={{ position: "absolute", left: st.x, top: st.y, width: st.s, height: st.s, background: i % 9 === 0 ? "#ffd21f" : "#ffffff", opacity: 0.7 }} />)}
        <div style={{ position: "absolute", right: -120, bottom: -260, width: 620, height: 620, borderRadius: 620, background: "linear-gradient(160deg, #3a8ff0, #1f6630 60%, #0a2766)" }} />
        <div style={{ display: "flex", fontSize: 26, color: "#7be05a", letterSpacing: 4, marginBottom: 18 }}>KOLKATA · WEST BENGAL · 2027</div>
        <div style={{ display: "flex", fontSize: 108, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>builder house ’27</div>
        <div style={{ display: "flex", fontSize: 34, color: "rgba(255,255,255,0.78)", marginTop: 22, maxWidth: 760 }}>Kolkata&apos;s flagship hackathon by Studio1 · 48h online sprint + 12h finale</div>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800, color: "#ffd21f", marginTop: 30 }}>PRIZE POOL: ??? · COMING SOON</div>
      </div>
    ),
    size,
  );
}
