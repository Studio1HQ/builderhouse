-- Admins added from the admin panel (owners in ADMIN_EMAILS always have access too).
CREATE TABLE IF NOT EXISTS admin_users (
  email       text PRIMARY KEY,
  added_by    text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Announcement email delivery stats.
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS emailed_at timestamptz;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS emailed_count integer NOT NULL DEFAULT 0;
