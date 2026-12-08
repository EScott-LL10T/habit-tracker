import { randomUUID } from "node:crypto";
import { query } from "../db.js";
import { HttpError } from "../utils/HttpError.js";
import { isUuid, validateHabitName, validateCompletionDate } from "../utils/validation.js";

// Mirrors HabitProvider in the frontend (habits / addHabit / deleteHabit / toggleHabit).
// Tables: habits (id, user_id, name, created_at)
//         habit_completions (id, habit_id, completed_date) UNIQUE (habit_id, completed_date)
//
// Habit shape returned to the frontend:
//   { id: string, name: string, completions: string[] }  // dates as "YYYY-MM-DD"
//
// All routes run behind requireAuth, so req.userId is the logged-in user.
// Every query is scoped to that user.

/** Throws 404 unless the habit exists and belongs to the user. */
async function assertHabitOwned(habitId, userId) {
  if (!isUuid(habitId)) {
    throw new HttpError(404, "Habit not found");
  }
  const result = await query(
    `SELECT 1 FROM habits WHERE id = $1 AND user_id = $2`,
    [habitId, userId]
  );
  if (result.rows.length === 0) {
    throw new HttpError(404, "Habit not found");
  }
}

/**
 * GET /api/habits
 * Success:  200 { habits: Habit[] }
 */
export async function listHabits(req, res) {
  const result = await query(
    `SELECT h.id,
            h.name,
            COALESCE(
              array_agg(to_char(c.completed_date, 'YYYY-MM-DD') ORDER BY c.completed_date)
                FILTER (WHERE c.completed_date IS NOT NULL),
              '{}'
            ) AS completions
     FROM habits h
     LEFT JOIN habit_completions c ON c.habit_id = h.id
     WHERE h.user_id = $1
     GROUP BY h.id
     ORDER BY h.created_at, h.id`,
    [req.userId]
  );

  res.json({ habits: result.rows });
}

/**
 * POST /api/habits
 * Body:     { name: string }
 * Success:  201 { habit: Habit }
 * Errors:   400 invalid input
 */
export async function createHabit(req, res) {
  const name = validateHabitName(req.body?.name);

  const result = await query(
    `INSERT INTO habits (id, user_id, name)
     VALUES ($1, $2, $3)
     RETURNING id, name`,
    [randomUUID(), req.userId, name]
  );

  res.status(201).json({ habit: { ...result.rows[0], completions: [] } });
}

/**
 * DELETE /api/habits/:habitId
 * Success:  204
 * Errors:   404 habit not found (or not owned by user)
 */
export async function deleteHabit(req, res) {
  const { habitId } = req.params;
  if (!isUuid(habitId)) {
    throw new HttpError(404, "Habit not found");
  }

  // Completions are removed by ON DELETE CASCADE.
  const result = await query(
    `DELETE FROM habits WHERE id = $1 AND user_id = $2`,
    [habitId, req.userId]
  );
  if (result.rowCount === 0) {
    throw new HttpError(404, "Habit not found");
  }

  res.status(204).end();
}

/**
 * PUT /api/habits/:habitId/completions/:date   (date = "YYYY-MM-DD")
 * Marks the habit complete on that date. Idempotent.
 * Success:  204
 * Errors:   400 invalid/future date, 404 habit not found
 */
export async function addCompletion(req, res) {
  const { habitId } = req.params;
  const date = validateCompletionDate(req.params.date);
  await assertHabitOwned(habitId, req.userId);

  await query(
    `INSERT INTO habit_completions (id, habit_id, completed_date)
     VALUES ($1, $2, $3)
     ON CONFLICT (habit_id, completed_date) DO NOTHING`,
    [randomUUID(), habitId, date]
  );

  res.status(204).end();
}

/**
 * DELETE /api/habits/:habitId/completions/:date   (date = "YYYY-MM-DD")
 * Un-marks the habit on that date. Idempotent.
 * Success:  204
 * Errors:   400 invalid date, 404 habit not found
 */
export async function removeCompletion(req, res) {
  const { habitId, date } = req.params;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new HttpError(400, "Date must be in YYYY-MM-DD format.");
  }
  await assertHabitOwned(habitId, req.userId);

  await query(
    `DELETE FROM habit_completions WHERE habit_id = $1 AND completed_date = $2`,
    [habitId, date]
  );

  res.status(204).end();
}
