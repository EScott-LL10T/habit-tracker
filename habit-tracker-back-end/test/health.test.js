import "./setup-env.js";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { closePool } from "../src/db.js";
import { setupTestDatabase } from "./helpers.js";

before(setupTestDatabase);
after(closePool);

test("GET /api/health reports API and database as ok", async () => {
  const res = await request(app).get("/api/health").expect(200);
  assert.equal(res.body.status, "ok");
  assert.equal(res.body.database, "ok");
});

test("unknown API routes return 404 JSON", async () => {
  const res = await request(app).get("/api/does-not-exist").expect(404);
  assert.deepEqual(res.body, { error: "Not found" });
});

test("malformed JSON body returns 400", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .set("Content-Type", "application/json")
    .send("{bad json")
    .expect(400);
  assert.equal(res.body.error, "Invalid JSON body");
});

test("CORS allows the configured frontend origin with credentials", async () => {
  const res = await request(app)
    .get("/api/health")
    .set("Origin", "http://localhost:5173")
    .expect(200);
  assert.equal(res.headers["access-control-allow-origin"], "http://localhost:5173");
  assert.equal(res.headers["access-control-allow-credentials"], "true");
});
