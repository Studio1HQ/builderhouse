-- Copies of the public forms in Neon. The forms are sent to Studio1's website first (it saves them in Supabase
-- and emails the confirmation); once Studio1 has accepted an entry, the same entry is also saved here.

-- Waitlist (the airlock): one row per email, updated if the same person signs up again.
CREATE TABLE IF NOT EXISTS waitlist_signups (
  id               bigserial PRIMARY KEY,
  email            text NOT NULL UNIQUE,
  name             text NOT NULL,
  role             text NOT NULL,
  organisation     text,
  source           text,
  ref              text,
  contact_consent  boolean NOT NULL DEFAULT false,
  email_updates    boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS waitlist_created_idx ON waitlist_signups (created_at DESC);

-- Sponsor / partner applications from /partner: one row per application.
CREATE TABLE IF NOT EXISTS partner_applications (
  id               bigserial PRIMARY KEY,
  kind             text NOT NULL,
  org_name         text NOT NULL,
  org_url          text,
  contact_name     text NOT NULL,
  email            text NOT NULL,
  contact_role     text,
  phone            text,
  audience         text,
  message          text NOT NULL,
  contact_consent  boolean NOT NULL DEFAULT false,
  email_updates    boolean NOT NULL DEFAULT false,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS partner_apps_created_idx ON partner_applications (created_at DESC);
CREATE INDEX IF NOT EXISTS partner_apps_email_idx ON partner_applications (lower(email));
