import "server-only";
import { query } from "@/lib/db";
import type { CertKind } from "@/lib/certs";

export type Award = { id: string; kind: CertKind; name: string; team_name: string | null; issued_at: string };

/** Active (not revoked) awards for one account. Only these are ever drawn or downloadable. */
export async function awardsFor(email: string): Promise<Award[]> {
  try {
    const { rows } = await query<Award>(
      "SELECT id, kind, name, team_name, issued_at::text AS issued_at FROM awards WHERE email = $1 AND revoked_at IS NULL ORDER BY issued_at",
      [email.toLowerCase()],
    );
    return rows;
  } catch (e) {
    console.error("awards lookup failed", e);
    return [];
  }
}

/** Public verification of a certificate ID. */
export async function verifyAward(id: string) {
  if (!/^BH27-[A-Z0-9]{3}-[A-Z0-9]{8}$/.test(id)) return null; // e.g. BH27-RU1-7K2Q9XMD
  const { rows } = await query<Award & { revoked_at: string | null }>(
    "SELECT id, kind, name, team_name, issued_at::text AS issued_at, revoked_at::text AS revoked_at FROM awards WHERE id = $1",
    [id],
  );
  return rows[0] ?? null;
}

/**
 * Organisers (ADMIN_EMAILS owners + admins added in the admin panel) always see every certificate
 * and badge in preview, so the host is never locked out of their own event.
 */
export async function isOrganiser(email: string): Promise<boolean> {
  const e = email.toLowerCase();
  const owners = (process.env.ADMIN_EMAILS || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  if (owners.includes(e)) return true;
  try {
    const { rows } = await query("SELECT 1 FROM admin_users WHERE email = $1", [e]);
    return rows.length > 0;
  } catch { return false; }
}
