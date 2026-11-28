-- One project submission per team, made on hackathon day once problem statements are out.
-- The track is chosen here (not at registration).
CREATE TABLE IF NOT EXISTS submissions (
  team_id       bigint PRIMARY KEY REFERENCES teams(id) ON DELETE CASCADE,
  track         text NOT NULL,
  title         text NOT NULL,
  tagline       text NOT NULL,          -- the idea in one line
  description   text NOT NULL,          -- problem, solution, how it works
  repo_url      text NOT NULL,
  demo_url      text,
  video_url     text,
  deck_url      text,
  docs_url      text,
  submitted_by  text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submissions_track_idx ON submissions (track);
CREATE INDEX IF NOT EXISTS submissions_updated_idx ON submissions (updated_at DESC);
