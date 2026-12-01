"use client";

import Link from "next/link";

export type Consent = { contactConsent: boolean; emailUpdates: boolean };

/**
 * The two required ticks every Studio1 form ends with (same wording as studio1hq.com):
 * store the details and email about next steps, and subscribe to Studio1's email updates.
 * The website's API checks both again.
 */
export default function ConsentTicks({ id, purpose, values, errors = {}, onChange }: {
  id: string;
  /** What they're sending, e.g. "waitlist sign-up" or "application". */
  purpose: string;
  values: Consent;
  errors?: Partial<Record<keyof Consent, string>>;
  onChange: (field: keyof Consent, checked: boolean) => void;
}) {
  const box = (field: keyof Consent, label: React.ReactNode) => {
    const err = errors[field];
    const errId = `${id}-${field}-error`;
    return (
      <div className="ctick">
        <label>
          <input type="checkbox" name={field} checked={values[field]} onChange={(e) => onChange(field, e.target.checked)}
            aria-required="true" aria-invalid={err ? true : undefined} aria-describedby={err ? errId : undefined} />
          <span>{label}</span>
        </label>
        {err && <p id={errId} className="f-err">{err}</p>}
      </div>
    );
  };
  return (
    <div className="cticks">
      {box("contactConsent", <>I agree that Studio1 can store the details I&apos;ve shared and email me about this {purpose} and next steps. See our <Link href="/privacy-policy" target="_blank">Privacy Policy</Link>.</>)}
      {box("emailUpdates", <>I&apos;m subscribing to Studio1&apos;s email updates about new roles, cohorts and events. I can unsubscribe at any time, and that won&apos;t affect my {purpose}.</>)}
    </div>
  );
}

/** Client-side copy of the website's consent errors, so people see them before sending. */
export function consentErrors(v: Consent): Partial<Record<keyof Consent, string>> {
  return {
    ...(v.contactConsent ? {} : { contactConsent: "Tick this so we can keep your details and email you about next steps." }),
    ...(v.emailUpdates ? {} : { emailUpdates: "Tick this to continue. Signing up includes our email updates, and you can unsubscribe at any time." }),
  };
}
