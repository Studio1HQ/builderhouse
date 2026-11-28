-- Role is no longer collected at registration.
ALTER TABLE team_members ALTER COLUMN role DROP NOT NULL;
