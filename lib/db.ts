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
    // explicit full certificate verification (what sslmode=require means in pg today), which also silences pg's deprecation warning
    g.__bhPool = new Pool({ connectionString: connectionString.replace(/sslmode=(require|prefer|verify-ca)/, "sslmode=verify-full"), max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 20_000 });
  }
  return g.__bhPool;
}

const transient = (e: unknown) => /terminated|timeout|ECONNRESET|ECONNREFUSED|57P01/i.test(String((e as { message?: string; code?: string })?.message ?? "") + String((e as { code?: string })?.code ?? ""));

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []) {
  try {
    return await pool().query<T>(text, params);
  } catch (e) {
    // Neon suspends idle computes; the first connection after a pause can drop while it wakes. Retry once.
    if (!transient(e)) throw e;
    await new Promise((r) => setTimeout(r, 400));
    return pool().query<T>(text, params);
  }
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
