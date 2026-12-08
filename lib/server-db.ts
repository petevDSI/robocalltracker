import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

let pool: Pool | undefined;

export function db(): Pool {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    // verify-full is what node-postgres does for "require" today; saying so keeps it that way.
    pool = new Pool({ connectionString: url.replace("sslmode=require", "sslmode=verify-full"), max: 5, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10000 });
    attachDatabasePool(pool);
  }
  return pool;
}
