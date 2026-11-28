import "server-only";
import { SITE_URL } from "@/lib/site";

/**
 * Branded, email-client-safe templates (table layout, inline styles, dark header, plain-text twin).
 * Every user-supplied value is HTML-escaped.
 */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const FONT = "'Instrument Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

function layout({ preheader, title, intro, body, cta, footerNote }: {
  preheader: string; title: string; intro: string; body?: string; cta?: { label: string; url: string }; footerNote?: string;
}) {
  const banner = `${SITE_URL}/email/banner.png`;
  const studio1 = `${SITE_URL}/email/studio1-logo.png`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f0;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f0;padding:32px 12px;">
  <tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;overflow:hidden;">
      <tr><td style="background:#05060c;line-height:0;">
        <a href="${SITE_URL}"><img src="${banner}" width="560" alt="Builder House 2027" style="display:block;width:100%;max-width:560px;height:auto;border:0;"></a>
      </td></tr>
      <tr><td style="padding:32px 32px 8px;font-family:${FONT};color:#09090b;">
        <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;font-weight:600;letter-spacing:-0.02em;">${esc(title)}</h1>
        <p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#3f3f46;">${intro}</p>
        ${body ?? ""}
        ${cta ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td style="border-radius:9px;background:#1a7fe8;">
          <a href="${cta.url}" style="display:inline-block;padding:13px 22px;font-family:${FONT};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:9px;">${esc(cta.label)}</a>
        </td></tr></table>` : ""}
      </td></tr>
      <tr><td style="padding:20px 32px 28px;font-family:${FONT};font-size:12.5px;line-height:1.6;color:#71717a;border-top:1px solid #f1f1f3;">
        ${footerNote ? `<p style="margin:0 0 10px;">${footerNote}</p>` : ""}
        <p style="margin:0;">Builder House 2027 · Kolkata's flagship hackathon · Organized by Studio1</p>
        <p style="margin:10px 0 0;"><img src="${studio1}" width="72" alt="Studio1" style="display:inline-block;width:72px;height:auto;border:0;opacity:0.8;"></p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
}

const row = (k: string, v: string) =>
  `<tr><td style="padding:10px 14px;font-family:${FONT};font-size:13px;color:#71717a;border-bottom:1px solid #f1f1f3;width:38%;">${k}</td><td style="padding:10px 14px;font-family:${FONT};font-size:14px;color:#09090b;border-bottom:1px solid #f1f1f3;">${v}</td></tr>`;
const table = (rows: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;border:1px solid #e4e4e7;border-radius:10px;border-collapse:separate;overflow:hidden;">${rows}</table>`;

type TeamInfo = { team: string; domain: string; org: string; city: string; members: { name: string; email: string; role: string }[] };

/** To the team leader, right after registration. */
export function teamRegisteredEmail(t: TeamInfo) {
  const leader = t.members[0];
  const crew = t.members.map((m, i) => `${esc(m.name)}${i === 0 ? " (leader)" : ""}`).join("<br>");
  const html = layout({
    preheader: `${t.team} is registered for Builder House 2027.`,
    title: "Your team is registered",
    intro: `Hi ${esc(leader.name.split(" ")[0])}, <b>${esc(t.team)}</b> is officially on the list for Builder House 2027. Here's what we have on file:`,
    body: table(row("Team", esc(t.team)) + row("Domain", esc(t.domain)) + row("From", `${esc(t.org)}, ${esc(t.city)}`) + row("Crew", crew))
      + `<p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#3f3f46;">Your dashboard has the timeline, problem statements as they unlock, your crew pass and the handbook. We'll email the whole team when Round 1 opens.</p>`,
    cta: { label: "Open your dashboard", url: `${SITE_URL}/dashboard` },
    footerNote: "You're receiving this because you registered a team for Builder House 2027.",
  });
  const text = `Your team is registered\n\nHi ${leader.name.split(" ")[0]}, ${t.team} is on the list for Builder House 2027.\n\nTeam: ${t.team}\nDomain: ${t.domain}\nFrom: ${t.org}, ${t.city}\nCrew: ${t.members.map((m) => m.name).join(", ")}\n\nOpen your dashboard: ${SITE_URL}/dashboard\n\nBuilder House 2027 · Kolkata's flagship hackathon · Organized by Studio1`;
  return { subject: `You're in: ${t.team} is registered for Builder House 2027`, html, text };
}

/** To each teammate the leader added. */
export function addedToTeamEmail(t: TeamInfo, member: { name: string }) {
  const leader = t.members[0];
  const html = layout({
    preheader: `${leader.name} added you to ${t.team} for Builder House 2027.`,
    title: `You're on ${esc(t.team)}`,
    intro: `Hi ${esc(member.name.split(" ")[0])}, <b>${esc(leader.name)}</b> registered you as part of <b>${esc(t.team)}</b> for Builder House 2027, Kolkata's flagship hackathon by Studio1.`,
    body: table(row("Team", esc(t.team)) + row("Domain", esc(t.domain)) + row("Team leader", esc(leader.name))),
    cta: { label: "See the event", url: SITE_URL },
    footerNote: `If you weren't expecting this, reply to this email and we'll remove you from the team.`,
  });
  const text = `You're on ${t.team}\n\nHi ${member.name.split(" ")[0]}, ${leader.name} registered you as part of ${t.team} (${t.domain}) for Builder House 2027.\n\nSee the event: ${SITE_URL}\n\nNot expecting this? Reply and we'll remove you.\n\nBuilder House 2027 · Kolkata's flagship hackathon · Organized by Studio1`;
  return { subject: `You've been added to ${t.team} for Builder House 2027`, html, text };
}

/** To a new newsletter subscriber. */
export function newsletterWelcomeEmail() {
  const html = layout({
    preheader: "Dates, venue and registrations land in your inbox first.",
    title: "You're on the launch list",
    intro: "Thanks for signing up. You'll hear about Builder House 2027 before anyone else: dates, venue, registrations and the prize pool.",
    body: `<p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:#3f3f46;">Builder House is a two-stage hackathon: an online sprint, then an in-person finale in Kolkata. Start thinking about your team.</p>`,
    cta: { label: "Visit Builder House", url: SITE_URL },
    footerNote: "You're receiving this because you joined the Builder House launch list. Reply with “unsubscribe” and we'll remove you.",
  });
  const text = `You're on the launch list\n\nThanks for signing up. You'll hear about Builder House 2027 first: dates, venue, registrations and the prize pool.\n\n${SITE_URL}\n\nReply "unsubscribe" to be removed.\n\nBuilder House 2027 · Kolkata's flagship hackathon · Organized by Studio1`;
  return { subject: "You're on the Builder House launch list", html, text };
}
