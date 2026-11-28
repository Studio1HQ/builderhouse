-- Indexes for the admin console's server-side search, sort and paging (stays fast with large tables).
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS teams_created_idx        ON teams (created_at DESC);
CREATE INDEX IF NOT EXISTS teams_domain_idx         ON teams (domain);
CREATE INDEX IF NOT EXISTS team_members_created_idx ON team_members (created_at DESC);
CREATE INDEX IF NOT EXISTS newsletter_created_idx   ON newsletter_signups (created_at DESC);
CREATE INDEX IF NOT EXISTS referrals_rank_idx       ON referrals (signups DESC, visits DESC);
CREATE INDEX IF NOT EXISTS audit_created_idx        ON admin_audit_log (created_at DESC);

-- trigram indexes: "contains" search (ILIKE '%term%') without scanning the whole table
CREATE INDEX IF NOT EXISTS teams_search_trgm      ON teams USING gin ((name || ' ' || org || ' ' || city) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS team_members_search_trgm ON team_members USING gin ((name || ' ' || email) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS newsletter_email_trgm  ON newsletter_signups USING gin (email gin_trgm_ops);
CREATE INDEX IF NOT EXISTS audit_search_trgm      ON admin_audit_log USING gin ((actor || ' ' || action || ' ' || coalesce(target, '')) gin_trgm_ops);
