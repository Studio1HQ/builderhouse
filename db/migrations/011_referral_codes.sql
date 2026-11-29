-- One unique referral code per person (name + random suffix), so people with the same name never share a code.
CREATE TABLE IF NOT EXISTS referral_codes (
  email       text PRIMARY KEY,
  code        text NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now()
);
-- Which code brought each team in (counted once, server-side, at registration).
ALTER TABLE teams ADD COLUMN IF NOT EXISTS referred_by text;
