// All event content lives here — edit this file to update the whole site.
// See docs/THEME.md for the design system and section order.

export const SOON = "Coming soon";

// Music player playlist — plays in order, then loops.
// File tracks: drop audio you own or have a licence for into /public/audio.
// If a file is missing it is skipped automatically. `synth` tracks are
// original chiptunes generated live in the browser (lib/chiptune.ts).
export type Track = { title: string; artist?: string; src?: string; synth?: number; label?: [string, string, string] };
// label = record-label colours [main, ring, highlight], themed on each album's art
export const PLAYLIST: Track[] = [
  { title: "Space Song", artist: "Beach House", src: "/audio/space-song.mp3", label: ["#8e1630", "#4d0b19", "#e8a3b0"] },
  // "#t=5" starts the track 5 seconds in
  { title: "Cornfield Chase", artist: "Hans Zimmer", src: "/audio/cornfield-chase.mp3#t=5", label: ["#d9a441", "#7a5a1e", "#fff1c4"] },
  { title: "Orbit Run", artist: "Builder House chiptune", synth: 0, label: ["#1a7fe8", "#0d4fa3", "#cfe3ff"] },
  { title: "Launch Window", artist: "Builder House chiptune", synth: 1, label: ["#2fbf5b", "#16883a", "#d9f7c9"] },
];

export const EVENT = {
  name: "Builder House",
  year: "’27",
  host: "Studio1",
  tagline: "12 hours of endless possibilities.",
  status: SOON,
  teamSize: "2–4 members",
  registerUrl: "#",
  prizePool: 100000, // ₹

  about: {
    title: "Welcome to the house.",
    body: "Builder House is Kolkata's flagship hackathon by Studio1, for people who ship. Two stages, one goal: take an idea from zero to a working demo, then build it for real in the room with mentors, judges and a few hundred other builders.",
    stats: [
      { v: "12h", k: "Offline finale" },
      { v: "48h", k: "Online sprint" },
      { v: "4", k: "Domains" },
      { v: "30", k: "Teams in the final" },
    ],
    facts: [
      { k: "Date", v: SOON, icon: "calendar" },
      { k: "Location", v: SOON, icon: "pin" },
      { k: "Team size", v: "2–4 members", icon: "team" },
      { k: "Format", v: "Online + offline", icon: "globe" },
    ],
  },

  timeline: [
    { title: "Registrations open", detail: "Form your team and sign up.", when: SOON },
    { title: "Round 1", detail: "48-hour online build sprint.", when: SOON },
    { title: "The Cut", detail: "Top 30 teams advance.", when: SOON },
    { title: "Round 2", detail: "12-hour offline finale.", when: SOON },
    { title: "Demos & awards", detail: "Pitch, get judged, celebrate.", when: SOON },
  ],

  domains: [
    { name: "AI", icon: "ai", blurb: "Agents, copilots and models that actually ship. Build the tool you wish existed.", tags: ["Agents", "RAG", "Copilots"] },
    { name: "Web3", icon: "web3", blurb: "Onchain apps, wallets and protocols, with UX a normal person can use.", tags: ["DeFi", "Wallets", "Infra"] },
    { name: "Cybersecurity", icon: "shield", blurb: "Break it, then fix it. Tooling that keeps builders and users safe.", tags: ["AppSec", "Privacy", "Tooling"] },
    { name: "FinTech", icon: "fintech", blurb: "Payments, credit and money tools built for how India actually spends.", tags: ["Payments", "UPI", "Lending"] },
    { name: "Sustainability", icon: "climate", blurb: "Climate, energy and civic tech that makes cities like Kolkata better to live in.", tags: ["Climate", "Energy", "Civic"] },
    { name: "Open Build", icon: "build", blurb: "Doesn't fit a box? Good. Bring the unusual idea and make it real.", tags: ["Dev tools", "Hardware", "Anything"] },
  ],

  // Fill these in when announced. Empty name → placeholder card is shown.
  judges: Array.from({ length: 4 }, () => ({ name: "", role: "", org: "" })),
  mentors: Array.from({ length: 4 }, () => ({ name: "", role: "", org: "" })),
  team: [
    { name: "", role: "Lead organiser" },
    { name: "", role: "Design" },
    { name: "", role: "Engineering" },
    { name: "", role: "Partnerships" },
    { name: "", role: "Community" },
    { name: "", role: "Operations" },
    { name: "", role: "Marketing" },
    { name: "", role: "Content" },
  ],

  // Sponsor tiers. Empty logos → placeholder slots.
  sponsors: [
    { tier: "Sponsors", slots: 3, logos: [] as string[] },
    { tier: "Chapter Partners", slots: 4, logos: [] as string[] },
    { tier: "Partners", slots: 4, logos: [] as string[] },
    { tier: "Community Partners", slots: 6, logos: [] as string[] },
  ],

  faq: [
    { q: "When and where is it?", a: "Dates and venue are coming soon. Register when it opens and you'll hear first." },
    { q: "Who can participate?", a: "Students and early builders of any background. If you can build, design or pitch, there's a seat for you." },
    { q: "Do I need a team?", a: "Teams are 2–4 members. Solo? Register anyway — we'll help you find a team before Round 1." },
    { q: "How are projects judged?", a: "Impact, technical depth, design and usability, and the quality of your demo." },
    { q: "Can my company sponsor or partner?", a: "Yes. Sponsor and partner slots open soon — reach out to the Studio1 team." },
  ],
};
