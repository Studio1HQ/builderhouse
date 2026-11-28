// Tiny JSON store with serialised writes (no lost updates under concurrent requests).
// Dev/demo backend only. In production replace these two functions with a real
// database (Postgres) / Redis — callers (API routes) don't need to change.
import { promises as fs } from "fs";
import path from "path";

const DIR = path.join(process.cwd(), "data");
const queues = new Map<string, Promise<unknown>>();

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try { return JSON.parse(await fs.readFile(path.join(DIR, name), "utf8")) as T; } catch { return fallback; }
}

/** Read-modify-write under a per-file queue, written atomically via a temp file. */
export function updateJson<T>(name: string, fallback: T, fn: (data: T) => T | void): Promise<T> {
  const prev = queues.get(name) || Promise.resolve();
  const next = prev.then(async () => {
    const data = await readJson<T>(name, fallback);
    const out = (fn(data) ?? data) as T;
    await fs.mkdir(DIR, { recursive: true });
    const file = path.join(DIR, name), tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(out, null, 2));
    await fs.rename(tmp, file);
    return out;
  });
  queues.set(name, next.catch(() => undefined));
  return next;
}
