-- Certificates and badges issued by admins. One row per person per award; the id is the public
-- certificate ID printed on the certificate and checked at /verify/<id>.
CREATE TABLE IF NOT EXISTS awards (
  id          text PRIMARY KEY,                -- e.g. BH27-T30-7K2Q9XMD (random, not guessable)
  email       text NOT NULL,
  name        text NOT NULL,                   -- name printed on the certificate
  kind        text NOT NULL CHECK (kind IN ('participation', 'finalist', 'top10', 'winner')),
  team_id     bigint REFERENCES teams(id) ON DELETE SET NULL,
  team_name   text,
  issued_by   text NOT NULL,
  issued_at   timestamptz NOT NULL DEFAULT now(),
  revoked_at  timestamptz,
  UNIQUE (email, kind)
);
CREATE INDEX IF NOT EXISTS awards_email_idx ON awards (email);
CREATE INDEX IF NOT EXISTS awards_issued_idx ON awards (issued_at DESC);
