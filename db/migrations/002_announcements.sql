-- Announcements written in the admin panel, shown in every participant's dashboard inbox.
CREATE TABLE IF NOT EXISTS announcements (
  id          bigserial PRIMARY KEY,
  title       text NOT NULL,
  body        text NOT NULL,
  tag         text NOT NULL DEFAULT 'Event',
  link        text,
  published   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS announcements_published_idx ON announcements (published, created_at DESC);

-- Admin actions (who did what), written by the admin panel.
CREATE TABLE IF NOT EXISTS admin_audit_log (
  id          bigserial PRIMARY KEY,
  actor       text NOT NULL,
  action      text NOT NULL,
  target      text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
