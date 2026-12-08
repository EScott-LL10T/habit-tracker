// Must be the FIRST import in every test file, so the app connects to the
// test database instead of your development database.
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) {
  throw new Error("TEST_DATABASE_URL must be set in .env to run tests.");
}
if (testUrl === process.env.DATABASE_URL) {
  throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL - tests wipe the database.");
}

process.env.DATABASE_URL = testUrl;
process.env.NODE_ENV = "test";
