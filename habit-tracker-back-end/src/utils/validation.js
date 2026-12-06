import { HttpError } from "./HttpError.js";

// Limits match the columns in schema.sql and the checks in the frontend forms.
const NAME_MAX = 100;
const EMAIL_MAX = 255;
const PASSWORD_MIN = 6;
const PASSWORD_MAX = 128;
const HABIT_NAME_MAX = 150;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function requireString(value, field) {
  if (typeof value !== "string") {
    throw new HttpError(400, `${field} is required.`);
  }
  return value;
}

export function validateName(value) {
  const name = requireString(value, "Name").trim();
  if (name === "") throw new HttpError(400, "Please enter your name.");
  if (name.length > NAME_MAX) {
    throw new HttpError(400, `Name must be at most ${NAME_MAX} characters.`);
  }
  return name;
}

export function validateEmail(value) {
  const email = requireString(value, "Email").trim().toLowerCase();
  if (email.length > EMAIL_MAX || !EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, "Please enter a valid email address.");
  }
  return email;
}

export function validateNewPassword(value) {
  const password = requireString(value, "Password");
  if (password.length < PASSWORD_MIN) {
    throw new HttpError(400, `Password must be at least ${PASSWORD_MIN} characters.`);
  }
  if (password.length > PASSWORD_MAX) {
    throw new HttpError(400, `Password must be at most ${PASSWORD_MAX} characters.`);
  }
  return password;
}

export function validateHabitName(value) {
  const name = requireString(value, "Habit name").trim();
  if (name === "") throw new HttpError(400, "Habit name is required.");
  if (name.length > HABIT_NAME_MAX) {
    throw new HttpError(400, `Habit name must be at most ${HABIT_NAME_MAX} characters.`);
  }
  return name;
}

export function isUuid(value) {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

/**
 * Validates a "YYYY-MM-DD" calendar date that isn't in the future.
 * Allows up to one day ahead of the server's UTC date, because the user's
 * local "today" can be ahead of UTC depending on their timezone.
 */
export function validateCompletionDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) {
    throw new HttpError(400, "Date must be in YYYY-MM-DD format.");
  }

  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, "Date is not a valid calendar date.");
  }

  const latestAllowed = new Date();
  latestAllowed.setUTCHours(0, 0, 0, 0);
  latestAllowed.setUTCDate(latestAllowed.getUTCDate() + 1);
  if (parsed > latestAllowed) {
    throw new HttpError(400, "Cannot complete a habit on a future date.");
  }

  return value;
}
