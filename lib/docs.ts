// Public guideline & policy pages. Edit copy here; pages render from this file.
// NOTE: policy texts are starting templates — have them reviewed before launch.
import { LEGAL_NAME } from "@/lib/site";
export type Doc = { slug: string; title: string; group: "Guidelines" | "Legal"; summary: string; sections: { h: string; p?: string[]; list?: string[] }[] };

// Soft launch: the Guidelines pages (handbook, submission, conduct, travel) only say "Coming soon"
// until this is true. Their copy below stays ready. The Legal pages are always published.
export const GUIDELINES_PUBLISHED = false;
export const isComingSoon = (d: Doc) => d.group === "Guidelines" && !GUIDELINES_PUBLISHED;

const CONTACT = "the Builder House team via the official channels shared at registration";

export const DOCS: Doc[] = [
  {
    slug: "participant-handbook", title: "Participant Handbook", group: "Guidelines",
    summary: "Everything you need to know to take part in Builder House 2027.",
    sections: [
      { h: "Overview", p: ["Builder House 2027 is a two-stage hackathon by Studio1. Round 1 is a 48-hour online build sprint. The top 30 teams advance to a 12-hour offline finale where domain problem statements are revealed on-site."] },
      { h: "Eligibility", list: ["Students and early-career builders of any background.", "Teams of 2–4 members. Solo builders can join a team during team matching.", "Each person may be part of only one team."] },
      { h: "Rounds", list: ["Registrations: create your account and form your team.", "Round 1: build and submit a working prototype online within 48 hours.", "The Cut: judges shortlist the top 30 teams.", "Round 2: a 12-hour in-person finale, followed by demos and awards."] },
      { h: "Judging", p: ["Projects are scored on impact and usefulness, technical depth, design and usability, and the quality of the demo and pitch."] },
      { h: "Your dashboard", p: ["Use the crew dashboard to manage your team, submit your project, follow the live timeline, download your certificates and read the full handbook."] },
      { h: "Help", p: [`Questions? Reach out to ${CONTACT}.`] },
    ],
  },
  {
    slug: "submission-guidelines", title: "Submission Guidelines", group: "Guidelines",
    summary: "What to submit, how, and by when.",
    sections: [
      { h: "What to submit", list: ["Project name and the domain you're competing in.", "A public repository (GitHub or similar) with a clear README.", "A live demo link, if your project can be hosted.", "A demo video of 3 minutes or less.", "A short pitch deck (optional, recommended)."] },
      { h: "Rules", list: ["All project code must be written during the event. Open-source libraries, frameworks and APIs are allowed.", "Only the team captain submits, on behalf of the whole team.", "You can edit your submission until the round deadline. Late submissions are not accepted.", "Plagiarism or reusing previously built projects leads to disqualification."] },
      { h: "README checklist", list: ["Problem and who it's for.", "What you built and how it works.", "Tech stack and architecture.", "How to run it locally.", "What's next."] },
    ],
  },
  {
    slug: "code-of-conduct", title: "Code of Conduct", group: "Guidelines",
    summary: "Builder House is for everyone. These rules keep it that way.",
    sections: [
      { h: "Our pledge", p: ["We are committed to a harassment-free experience for everyone, regardless of gender, identity, age, ability, appearance, background, religion or level of experience."] },
      { h: "Expected behaviour", list: ["Be kind, respectful and inclusive.", "Credit others' work and ideas.", "Help newcomers and share knowledge.", "Follow instructions from organisers and venue staff."] },
      { h: "Unacceptable behaviour", list: ["Harassment, intimidation or discrimination of any kind.", "Offensive comments, imagery or content.", "Disrupting talks, judging or other teams' work.", "Cheating, plagiarism or misrepresenting your work."] },
      { h: "Reporting", p: [`If you experience or witness unacceptable behaviour, contact a crew member on-site or ${CONTACT}. Reports are handled confidentially. Organisers may warn, remove or disqualify anyone who breaks this code.`] },
    ],
  },
  {
    slug: "travel-guidelines", title: "Travel Guidelines", group: "Guidelines",
    summary: "Getting to the offline finale.",
    sections: [
      { h: "Venue", p: ["The venue, check-in times and directions will be shared with finalists once confirmed."] },
      { h: "Before you travel", list: ["Carry a government-issued photo ID and your college or work ID.", "Bring your laptop, charger, extension cord and any hardware your project needs.", "Plan to arrive before check-in closes. Late arrivals may not be admitted."] },
      { h: "Travel support", p: ["Details on travel support or reimbursement, if offered, will be shared with finalists along with the eligibility criteria and claim process."] },
      { h: "Safety", p: ["Follow venue rules and local guidance. If you need help on the day, find any crew member."] },
    ],
  },
  {
    slug: "privacy-policy", title: "Privacy Policy", group: "Legal",
    summary: `How ${LEGAL_NAME} collects and uses your information.`,
    sections: [
      { h: "Who we are", p: [`Builder House 2027 is organised by ${LEGAL_NAME} ("Studio1", "we", "us"). ${LEGAL_NAME} is responsible for the personal information collected through this website, the registration form and the participant dashboard.`] },
      { h: "What we collect", list: ["Information you give us: name, email, phone, college or organisation, GitHub and LinkedIn profiles, team details and project submissions.", "Waitlist sign-ups (name, email, whether you're a student or working, college or company), partner applications and referral activity.", "Basic technical data such as browser type, needed to run the site securely.", "How the site is used, through Google Analytics: pages visited, how you got here, device type and approximate location (country and city). It uses cookies. Visitors in the EEA, the UK and Switzerland are measured without analytics cookies."] },
      { h: "How we use it", list: ["To run the hackathon: registration, communication, judging and certificates.", "To email the waitlist when registrations open, reply to partner applications, and send updates you've subscribed to.", "To keep the platform secure and prevent abuse.", "To see which pages and channels bring people to Builder House, so we can improve the site and our outreach."] },
      { h: "Sharing", p: ["We don't sell your data. We may share limited information with judges, mentors and sponsors only where needed to run the event, and with service providers who help us operate the platform."] },
      { h: "Your choices", p: [`You can unsubscribe from emails at any time and ask us to access, correct or delete your data by contacting ${CONTACT}.`] },
    ],
  },
  {
    slug: "terms", title: "Terms", group: "Legal",
    summary: "The rules for using this site and taking part.",
    sections: [
      { h: "Acceptance", p: [`These terms are an agreement between you and ${LEGAL_NAME} ("Studio1"), which organises Builder House 2027. By registering for or taking part in Builder House 2027, you agree to these terms, the Code of Conduct and the Submission Guidelines.`] },
      { h: "Your project", p: ["You keep ownership of what you build. By submitting, you allow Studio1 to showcase your project name, description, screenshots and demo for promoting the event."] },
      { h: "Our content", p: [`The Builder House name, logos, artwork and the content of this website are © ${LEGAL_NAME}. Please don't reuse them without permission, beyond sharing or talking about the event.`] },
      { h: "Eligibility & disqualification", p: ["Organisers may disqualify any participant or team that breaks the rules, provides false information or behaves in a way that harms others."] },
      { h: "Changes", p: ["We may update the schedule, format or these terms. We'll communicate significant changes through the dashboard and email."] },
      { h: "Liability", p: ["The event is provided as-is. To the extent permitted by law, Studio1 is not liable for indirect losses arising from participation."] },
    ],
  },
  {
    slug: "refund-policy", title: "Refund Policy", group: "Legal",
    summary: `Fees and refunds for Builder House 2027, organised by ${LEGAL_NAME}.`,
    sections: [
      { h: "Participation fee", p: ["If participation is free, no payment is collected and this policy does not apply."] },
      { h: "Paid items", p: [`If ${LEGAL_NAME} offers any paid item (such as merchandise or optional add-ons), refund eligibility and timelines will be stated at the time of purchase.`] },
      { h: "Cancellations", p: [`If ${LEGAL_NAME} cancels the event, any fees paid will be refunded in full. For questions, contact ${CONTACT}.`] },
    ],
  },
];

export const getDoc = (slug: string) => DOCS.find((d) => d.slug === slug);
