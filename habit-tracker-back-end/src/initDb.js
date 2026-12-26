import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Missing required environment variable: DATABASE_URL");
  process.exit(1);
}

function shouldEnableDefaultSsl(connectionString) {
  try {
    const url = new URL(connectionString);
    if (url.searchParams.has("sslmode")) return false;
    return url.hostname !== "localhost" && url.hostname !== "127.0.0.1";
  } catch {
    return false;
  }
}

const schemaPath = new URL("../schema.sql", import.meta.url);
const client = new pg.Client({
  connectionString: databaseUrl,
  ...(shouldEnableDefaultSsl(databaseUrl) ? { ssl: true } : {}),
  connectionTimeoutMillis: 10_000,
});

try {
  const schema = await readFile(schemaPath, "utf8");
  await client.connect();
  await client.query(schema);
  console.log("Database schema initialized successfully.");
} catch (err) {
  console.error("Failed to initialize database schema:", err);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
