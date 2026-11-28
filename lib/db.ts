import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";

/**
 * Postgres on Neon via node-postgres, over the POOLED connection string (DATABASE_URL).
 * One pool per server process (kept on globalThis so dev hot-reloads don't leak pools).
 */
const g = globalThis as unknown as { __bhPool?: Pool };

export function pool(): Pool {
  if (!g.__bhPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    g.__bhPool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
  }
  return g.__bhPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  return pool().query<T>(text, params);
}

/** Runs fn inside a transaction (BEGIN/COMMIT, ROLLBACK on error). */
export async function tx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query("BEGIN");
    const out = await fn(c);
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/** Postgres unique-violation helper: returns the violated constraint name, if any. */
export function uniqueViolation(e: unknown): string | null {
  const err = e as { code?: string; constraint?: string };
  return err?.code === "23505" ? err.constraint ?? "unique" : null;
}
