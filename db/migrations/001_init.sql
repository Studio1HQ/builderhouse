-- Builder House 2027: core tables (teams, newsletter, referrals, profiles).
-- Users, sessions and passwords live in the `neon_auth` schema (Neon Managed Better Auth).

CREATE TABLE IF NOT EXISTS newsletter_signups (
  id          bigserial PRIMARY KEY,
  email       text NOT NULL UNIQUE,
  source      text NOT NULL DEFAULT 'newsletter',
  note        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS teams (
  id          bigserial PRIMARY KEY,
  name        text NOT NULL,
  size        smallint NOT NULL CHECK (size BETWEEN 2 AND 4),
  domain      text NOT NULL,
  org         text NOT NULL,
  city        text NOT NULL,
  leader_user_id text,                 -- neon_auth user id of the team leader
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS teams_name_lower_key ON teams (lower(name));

CREATE TABLE IF NOT EXISTS team_members (
  id          bigserial PRIMARY KEY,
  team_id     bigint NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  position    smallint NOT NULL,       -- 0 = leader
  name        text NOT NULL,
  email       text NOT NULL UNIQUE,    -- one team per person
  phone       text NOT NULL,
  github      text NOT NULL,
  linkedin    text NOT NULL,
  role        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (team_id, position)
);
CREATE INDEX IF NOT EXISTS team_members_team_id_idx ON team_members (team_id);

CREATE TABLE IF NOT EXISTS referrals (
  code        text PRIMARY KEY,
  visits      integer NOT NULL DEFAULT 0,
  signups     integer NOT NULL DEFAULT 0,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  email       text PRIMARY KEY,
  avatar_key  text,                    -- object key in the `uploads` bucket
  updated_at  timestamptz NOT NULL DEFAULT now()
);
