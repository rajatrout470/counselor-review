import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";
import { Pool } from "pg";

// Node gives each address of the database 250 ms to answer, which is too short
// for a server far away: every attempt is dropped and connecting never succeeds.
setDefaultAutoSelectFamilyAttemptTimeout(1_000);

export interface Queryable {
  query<T>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

export interface Db extends Queryable {
  /** Runs everything or, if it throws, nothing. */
  transaction<T>(run: (tx: Queryable) => Promise<T>): Promise<T>;
}

function connect(): Db {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set. The README explains how to add it.");
  const pool = new Pool({ connectionString, max: 10, connectionTimeoutMillis: 15_000 });
  // Neon closes idle connections when it goes to sleep. The pool opens new ones,
  // but without a listener the error would stop the server.
  pool.on("error", (error) => console.warn("Idle database connection closed:", error.message));

  return {
    query: async <T>(text: string, params?: unknown[]) => ({ rows: (await pool.query(text, params)).rows as T[] }),
    async transaction(run) {
      const client = await pool.connect();
      let failure: Error | undefined;
      try {
        await client.query("BEGIN");
        const result = await run({
          query: async <T>(text: string, params?: unknown[]) => ({ rows: (await client.query(text, params)).rows as T[] }),
        });
        await client.query("COMMIT");
        return result;
      } catch (error) {
        // If even this fails the connection is broken, so don't reuse it.
        await client.query("ROLLBACK").catch((problem: Error) => (failure = problem));
        throw error;
      } finally {
        client.release(failure);
      }
    },
  };
}

// Kept on globalThis so hot reloads in development reuse the connections.
const holder = globalThis as { caseloadDb?: Db };

export function getDb(): Db {
  return (holder.caseloadDb ??= connect());
}

/** For tests, which bring their own database. */
export function setDb(db: Db) {
  holder.caseloadDb = db;
}
