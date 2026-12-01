// All event content lives here — edit this file to update the whole site.
// Tracks live in lib/tracks.ts (server-only, hidden until TRACKS_REVEALED=true).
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
  tagline: "Come build with us.",
  status: SOON,
  teamSize: "2–4 members",
  registerUrl: "#",
  // ₹ amount. null = surprise: the slot machine lands on "???" until the prize pool is announced.
  prizePool: null as number | null,

  about: {
    title: "Welcome to the house.",
    body: "Builder House is Studio1's first-ever hackathon, built on a simple idea: the best way to learn is to build. It's a place to meet other builders, learn from people who've shipped, and turn an idea into something real. The details are on their way. Join the waitlist and you'll hear first.",
    facts: [
      { k: "Date", v: SOON, icon: "calendar" },
      { k: "Location", v: SOON, icon: "pin" },
      { k: "Team size", v: "2–4 members", icon: "team" },
      { k: "Format", v: SOON, icon: "globe" },
    ],
  },

  // Kept high-level for the soft launch. glyph = StageGlyph art: 0 clipboard, 1 laptop, 2 scissors, 3 house, 4 trophy.
  timeline: [
    { title: "Registrations open", detail: "Form your team and sign up.", when: SOON, glyph: 0 },
    { title: "Build", detail: "Bring an idea and make it real.", when: SOON, glyph: 1 },
    { title: "Builder House", detail: "Builders, mentors and judges under one roof.", when: SOON, glyph: 3 },
    { title: "Demos & awards", detail: "Show what you built and celebrate.", when: SOON, glyph: 4 },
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
    { q: "When and where is it?", a: "Dates and venue are coming soon. Join the waitlist and you'll hear first." },
    { q: "Who can participate?", a: "Students and early builders of any background. If you can build, design or pitch, there's a seat for you." },
    { q: "Do I need a team?", a: "Teams are 2–4 members. Solo? Join the waitlist anyway — we'll help you find a team before the hackathon." },
    { q: "How are projects judged?", a: "Impact, technical depth, design and usability, and the quality of your demo." },
    { q: "Can my company sponsor or partner?", a: "Yes. Apply on the partner page (builderhouse.studio1hq.com/partner) and the Studio1 team will reply within a few working days." },
  ],
};
