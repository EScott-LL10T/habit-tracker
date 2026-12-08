import { readFile } from "node:fs/promises";
import pg from "pg";
import request from "supertest";
import app from "../src/app.js";
import { query } from "../src/db.js";

const schemaPath = new URL("../schema.sql", import.meta.url);

/**
 * Creates the test database if needed and rebuilds the schema from schema.sql.
 * Call once per test file in `before`.
 */
export async function setupTestDatabase() {
  const testUrl = new URL(process.env.DATABASE_URL);
  const dbName = testUrl.pathname.slice(1);

  // Connect to the default "postgres" database to create the test database.
  const adminUrl = new URL(testUrl);
  adminUrl.pathname = "/postgres";
  const admin = new pg.Client({ connectionString: adminUrl.toString() });
  await admin.connect();
  try {
    const exists = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);
    if (exists.rows.length === 0) {
      await admin.query(`CREATE DATABASE "${dbName.replace(/"/g, '""')}"`);
    }
  } finally {
    await admin.end();
  }

  const schema = await readFile(schemaPath, "utf8");
  await query("DROP TABLE IF EXISTS habit_completions, habits, users CASCADE");
  await query(schema);
}

/** Removes all rows. Call in `beforeEach` so tests don't affect each other. */
export async function resetData() {
  await query("TRUNCATE users CASCADE");
}

let userCounter = 0;

/**
 * Signs up a new user and returns a supertest agent that keeps the auth cookie,
 * plus the created user.
 */
export async function createLoggedInUser(overrides = {}) {
  userCounter += 1;
  const details = {
    name: "Test User",
    email: `user${userCounter}@example.com`,
    password: "password123",
    ...overrides,
  };

  const agent = request.agent(app);
  const res = await agent.post("/api/auth/signup").send(details).expect(201);
  return { agent, user: res.body.user, password: details.password };
}

/** Today's date as "YYYY-MM-DD" (UTC). */
export function today() {
  return new Date().toISOString().slice(0, 10);
}

/** A date `days` from today as "YYYY-MM-DD" (UTC). Negative = past. */
export function daysFromToday(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
