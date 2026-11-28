-- Podium awards: first and second runner-up alongside the winner.
ALTER TABLE awards DROP CONSTRAINT IF EXISTS awards_kind_check;
ALTER TABLE awards ADD CONSTRAINT awards_kind_check CHECK (kind IN ('participation', 'finalist', 'top10', 'runner2', 'runner1', 'winner'));
