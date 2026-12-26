import pg from "pg";
import { config } from "./config.js";

// Return DATE columns (e.g. habit_completions.completed_date) as "YYYY-MM-DD"
// strings instead of JS Dates, so they aren't shifted by the server's timezone.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

function shouldEnableDefaultSsl(connectionString) {
  try {
    const url = new URL(connectionString);
    // If sslmode is specified (e.g. Neon's ?sslmode=require), let pg parse it directly.
    if (url.searchParams.has("sslmode")) return false;
    return config.isProduction && url.hostname !== "localhost" && url.hostname !== "127.0.0.1";
  } catch {
    return false;
  }
}

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ...(shouldEnableDefaultSsl(config.databaseUrl) ? { ssl: true } : {}),
  max: 10,
  idleTimeoutMillis: 30_000,
  // 10s accommodates Neon free-tier scale-to-zero compute cold starts.
  connectionTimeoutMillis: 10_000,
});

// An idle client erroring (e.g. the database restarting) must not crash the server.
pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});

/**
 * Run a single parameterised query.
 * Always pass user input via `params` ($1, $2, ...), never string concatenation.
 */
export function query(text, params) {
  return pool.query(text, params);
}

/**
 * Run several queries in one transaction.
 * `callback` receives a dedicated client; it commits if the callback resolves
 * and rolls back if it throws.
 */
export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Throws if the database can't be reached. */
export async function checkDatabaseConnection() {
  await pool.query("SELECT 1");
}

export function closePool() {
  return pool.end();
}
