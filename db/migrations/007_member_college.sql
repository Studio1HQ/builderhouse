-- Each team member's own college / organisation (teams can mix colleges).
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS college text;
UPDATE team_members m SET college = t.org FROM teams t WHERE t.id = m.team_id AND m.college IS NULL;
