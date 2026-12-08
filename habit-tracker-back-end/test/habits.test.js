import "./setup-env.js";
import { describe, test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { closePool, query } from "../src/db.js";
import {
  setupTestDatabase,
  resetData,
  createLoggedInUser,
  today,
  daysFromToday,
} from "./helpers.js";

before(setupTestDatabase);
beforeEach(resetData);
after(closePool);

async function createHabit(agent, name = "Drink water") {
  const res = await agent.post("/api/habits").send({ name }).expect(201);
  return res.body.habit;
}

describe("authentication", () => {
  for (const [method, path] of [
    ["get", "/api/habits"],
    ["post", "/api/habits"],
    ["delete", "/api/habits/00000000-0000-0000-0000-000000000000"],
    ["put", `/api/habits/00000000-0000-0000-0000-000000000000/completions/${today()}`],
    ["delete", `/api/habits/00000000-0000-0000-0000-000000000000/completions/${today()}`],
  ]) {
    test(`${method.toUpperCase()} ${path} requires login`, async () => {
      await request(app)[method](path).expect(401);
    });
  }
});

describe("GET /api/habits", () => {
  test("returns an empty list for a new user", async () => {
    const { agent } = await createLoggedInUser();
    const res = await agent.get("/api/habits").expect(200);
    assert.deepEqual(res.body, { habits: [] });
  });

  test("returns habits in creation order with sorted completion dates", async () => {
    const { agent } = await createLoggedInUser();
    const first = await createHabit(agent, "Read");
    const second = await createHabit(agent, "Run");

    await agent.put(`/api/habits/${first.id}/completions/${today()}`).expect(204);
    await agent.put(`/api/habits/${first.id}/completions/${daysFromToday(-2)}`).expect(204);

    const res = await agent.get("/api/habits").expect(200);
    assert.deepEqual(res.body.habits, [
      { id: first.id, name: "Read", completions: [daysFromToday(-2), today()] },
      { id: second.id, name: "Run", completions: [] },
    ]);
  });
});

describe("POST /api/habits", () => {
  test("creates a habit with a trimmed name", async () => {
    const { agent } = await createLoggedInUser();
    const res = await agent.post("/api/habits").send({ name: "  Meditate  " }).expect(201);
    assert.equal(res.body.habit.name, "Meditate");
    assert.deepEqual(res.body.habit.completions, []);
    assert.ok(res.body.habit.id);
  });

  test("rejects an empty name with 400", async () => {
    const { agent } = await createLoggedInUser();
    const res = await agent.post("/api/habits").send({ name: "   " }).expect(400);
    assert.equal(res.body.error, "Habit name is required.");
  });

  test("rejects a name over 150 characters with 400", async () => {
    const { agent } = await createLoggedInUser();
    await agent.post("/api/habits").send({ name: "x".repeat(151) }).expect(400);
  });
});

describe("DELETE /api/habits/:habitId", () => {
  test("deletes the habit and its completions", async () => {
    const { agent } = await createLoggedInUser();
    const habit = await createHabit(agent);
    await agent.put(`/api/habits/${habit.id}/completions/${today()}`).expect(204);

    await agent.delete(`/api/habits/${habit.id}`).expect(204);

    const res = await agent.get("/api/habits").expect(200);
    assert.deepEqual(res.body.habits, []);
    const { rows } = await query("SELECT * FROM habit_completions");
    assert.equal(rows.length, 0);
  });

  test("returns 404 for a habit that doesn't exist", async () => {
    const { agent } = await createLoggedInUser();
    await agent.delete("/api/habits/00000000-0000-0000-0000-000000000000").expect(404);
  });

  test("returns 404 for a malformed id", async () => {
    const { agent } = await createLoggedInUser();
    await agent.delete("/api/habits/not-a-uuid").expect(404);
  });
});

describe("completions", () => {
  test("marking complete is idempotent", async () => {
    const { agent } = await createLoggedInUser();
    const habit = await createHabit(agent);

    await agent.put(`/api/habits/${habit.id}/completions/${today()}`).expect(204);
    await agent.put(`/api/habits/${habit.id}/completions/${today()}`).expect(204);

    const res = await agent.get("/api/habits").expect(200);
    assert.deepEqual(res.body.habits[0].completions, [today()]);
  });

  test("un-marking removes the date and is idempotent", async () => {
    const { agent } = await createLoggedInUser();
    const habit = await createHabit(agent);
    await agent.put(`/api/habits/${habit.id}/completions/${today()}`).expect(204);

    await agent.delete(`/api/habits/${habit.id}/completions/${today()}`).expect(204);
    await agent.delete(`/api/habits/${habit.id}/completions/${today()}`).expect(204);

    const res = await agent.get("/api/habits").expect(200);
    assert.deepEqual(res.body.habits[0].completions, []);
  });

  test("rejects a future date with 400", async () => {
    const { agent } = await createLoggedInUser();
    const habit = await createHabit(agent);
    const res = await agent
      .put(`/api/habits/${habit.id}/completions/${daysFromToday(5)}`)
      .expect(400);
    assert.equal(res.body.error, "Cannot complete a habit on a future date.");
  });

  for (const badDate of ["2026-02-30", "06-12-2026", "yesterday"]) {
    test(`rejects invalid date "${badDate}" with 400`, async () => {
      const { agent } = await createLoggedInUser();
      const habit = await createHabit(agent);
      await agent.put(`/api/habits/${habit.id}/completions/${badDate}`).expect(400);
    });
  }

  test("returns 404 for a habit that doesn't exist", async () => {
    const { agent } = await createLoggedInUser();
    await agent
      .put(`/api/habits/00000000-0000-0000-0000-000000000000/completions/${today()}`)
      .expect(404);
  });
});

describe("users can only access their own habits", () => {
  test("another user cannot see, delete or toggle my habits", async () => {
    const owner = await createLoggedInUser();
    const other = await createLoggedInUser();
    const habit = await createHabit(owner.agent);

    const list = await other.agent.get("/api/habits").expect(200);
    assert.deepEqual(list.body.habits, []);

    await other.agent.delete(`/api/habits/${habit.id}`).expect(404);
    await other.agent.put(`/api/habits/${habit.id}/completions/${today()}`).expect(404);
    await other.agent.delete(`/api/habits/${habit.id}/completions/${today()}`).expect(404);

    // Owner's habit is untouched
    const ownerList = await owner.agent.get("/api/habits").expect(200);
    assert.equal(ownerList.body.habits.length, 1);
    assert.deepEqual(ownerList.body.habits[0].completions, []);
  });
});
