-- Teams choose their track later, from the dashboard (not at registration).
ALTER TABLE teams ALTER COLUMN domain DROP NOT NULL;
