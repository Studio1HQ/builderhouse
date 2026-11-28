import "server-only";

/**
 * Transactional email via Resend (https://resend.com), sent from your own domain.
 * Needs RESEND_API_KEY and EMAIL_FROM (e.g. "Builder House <hello@studio1hq.com>") on a domain
 * verified in Resend (SPF + DKIM DNS records). Without a key, emails are skipped and logged,
 * so signups never fail because of email.
 */
export type Mail = { to: string | string[]; subject: string; html: string; text: string; replyTo?: string };

export async function sendEmail(mail: Mail): Promise<{ ok: boolean; id?: string; skipped?: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`[email] skipped (RESEND_API_KEY/EMAIL_FROM not set): "${mail.subject}"`);
    return { ok: false, skipped: true };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: Array.isArray(mail.to) ? mail.to : [mail.to], subject: mail.subject, html: mail.html, text: mail.text,
        reply_to: mail.replyTo || process.env.EMAIL_REPLY_TO || undefined,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      console.error(`[email] send failed (${res.status}): ${data.message ?? "unknown error"}`);
      return { ok: false, error: data.message ?? `HTTP ${res.status}` };
    }
    return { ok: true, id: data.id };
  } catch (e) {
    console.error("[email] send failed", e);
    return { ok: false, error: e instanceof Error ? e.message : "send failed" };
  }
}
