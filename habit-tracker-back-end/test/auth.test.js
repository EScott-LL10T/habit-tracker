import "./setup-env.js";
import { describe, test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { closePool, query } from "../src/db.js";
import { setupTestDatabase, resetData, createLoggedInUser } from "./helpers.js";

before(setupTestDatabase);
beforeEach(resetData);
after(closePool);

const validSignup = {
  name: "Elliot",
  email: "Elliot@Example.com",
  password: "password123",
};

function getAuthCookie(res) {
  return (res.headers["set-cookie"] ?? []).find((c) => c.startsWith("token="));
}

describe("POST /api/auth/signup", () => {
  test("creates a user, returns the profile and sets an httpOnly cookie", async () => {
    const res = await request(app).post("/api/auth/signup").send(validSignup).expect(201);

    assert.equal(res.body.user.name, "Elliot");
    assert.equal(res.body.user.email, "elliot@example.com"); // normalised
    assert.ok(res.body.user.id);
    assert.ok(res.body.user.createdAt);
    assert.equal(res.body.user.passwordHash, undefined);
    assert.equal(res.body.user.password_hash, undefined);

    const cookie = getAuthCookie(res);
    assert.ok(cookie, "expected auth cookie");
    assert.match(cookie, /HttpOnly/);
  });

  test("stores a hashed password, not the plain text", async () => {
    await request(app).post("/api/auth/signup").send(validSignup).expect(201);
    const { rows } = await query("SELECT password_hash FROM users");
    assert.notEqual(rows[0].password_hash, validSignup.password);
    assert.match(rows[0].password_hash, /^scrypt\$/);
  });

  test("rejects a duplicate email (case-insensitive) with 409", async () => {
    await request(app).post("/api/auth/signup").send(validSignup).expect(201);
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ ...validSignup, email: "ELLIOT@example.com" })
      .expect(409);
    assert.equal(res.body.error, "An account with this email already exists.");
  });

  for (const [label, body, message] of [
    ["missing name", { ...validSignup, name: "   " }, "Please enter your name."],
    ["invalid email", { ...validSignup, email: "not-an-email" }, "Please enter a valid email address."],
    ["short password", { ...validSignup, password: "123" }, "Password must be at least 6 characters."],
    ["missing body", undefined, "Name is required."],
  ]) {
    test(`rejects ${label} with 400`, async () => {
      const res = await request(app).post("/api/auth/signup").send(body).expect(400);
      assert.equal(res.body.error, message);
    });
  }
});

describe("POST /api/auth/login", () => {
  test("logs in with correct credentials (email case-insensitive)", async () => {
    await request(app).post("/api/auth/signup").send(validSignup).expect(201);

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "  ELLIOT@example.com ", password: validSignup.password })
      .expect(200);

    assert.equal(res.body.user.email, "elliot@example.com");
    assert.ok(getAuthCookie(res));
  });

  test("rejects a wrong password with 401", async () => {
    await request(app).post("/api/auth/signup").send(validSignup).expect(201);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: validSignup.email, password: "wrong-password" })
      .expect(401);
    assert.equal(res.body.error, "Invalid email or password.");
    assert.equal(getAuthCookie(res), undefined);
  });

  test("rejects an unknown email with the same 401 message", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "password123" })
      .expect(401);
    assert.equal(res.body.error, "Invalid email or password.");
  });

  test("rejects missing fields with 400", async () => {
    await request(app).post("/api/auth/login").send({ email: "a@b.com" }).expect(400);
  });
});

describe("GET /api/auth/me and POST /api/auth/logout", () => {
  test("returns 401 when not logged in", async () => {
    await request(app).get("/api/auth/me").expect(401);
  });

  test("returns the current user when logged in", async () => {
    const { agent, user } = await createLoggedInUser();
    const res = await agent.get("/api/auth/me").expect(200);
    assert.deepEqual(res.body.user, user);
  });

  test("rejects a tampered token", async () => {
    await request(app)
      .get("/api/auth/me")
      .set("Cookie", "token=not.a.realtoken")
      .expect(401);
  });

  test("returns 401 if the account was deleted", async () => {
    const { agent, user } = await createLoggedInUser();
    await query("DELETE FROM users WHERE id = $1", [user.id]);
    await agent.get("/api/auth/me").expect(401);
  });

  test("logout clears the cookie so /me returns 401", async () => {
    const { agent } = await createLoggedInUser();
    await agent.post("/api/auth/logout").expect(204);
    await agent.get("/api/auth/me").expect(401);
  });
});
