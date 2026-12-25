import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool: Pool | null = databaseUrl
  ? (globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    }))
  : null;

if (pool && process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

const realDb = pool ? drizzle(pool) : null;

export const db: NodePgDatabase =
  realDb ??
  (new Proxy({} as NodePgDatabase, {
    get(_target, prop) {
      return () => {
        throw new Error(
          `DATABASE_URL is required to use db.${String(prop)}()`
        );
      };
    },
  }));
