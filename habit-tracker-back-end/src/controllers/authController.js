import { randomUUID } from "node:crypto";
import { query } from "../db.js";
import { HttpError } from "../utils/HttpError.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { setAuthCookie, clearAuthCookie, getUserIdFromRequest } from "../utils/authToken.js";
import { validateName, validateEmail, validateNewPassword } from "../utils/validation.js";

// Mirrors AuthProvider in the frontend (signUp / login / logout / current user).
// Table: users (id, name, email, password_hash, created_at)

// Hash compared against when the email doesn't exist, so a failed login takes
// about the same time whether or not the account exists.
const dummyPasswordHash = await hashPassword("dummy-password-for-timing");

function toUserProfile(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at.toISOString(),
  };
}

/**
 * POST /api/auth/signup
 * Body:     { name: string, email: string, password: string }
 * Success:  201 { user: { id, name, email, createdAt } }
 * Errors:   400 invalid input, 409 email already registered
 */
export async function signUp(req, res) {
  const name = validateName(req.body?.name);
  const email = validateEmail(req.body?.email);
  const password = validateNewPassword(req.body?.password);

  const passwordHash = await hashPassword(password);

  let result;
  try {
    result = await query(
      `INSERT INTO users (id, name, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, created_at`,
      [randomUUID(), name, email, passwordHash]
    );
  } catch (err) {
    if (err.code === "23505") {
      throw new HttpError(409, "An account with this email already exists.");
    }
    throw err;
  }

  const user = toUserProfile(result.rows[0]);
  setAuthCookie(res, user.id);
  res.status(201).json({ user });
}

/**
 * POST /api/auth/login
 * Body:     { email: string, password: string }
 * Success:  200 { user: { id, name, email, createdAt } }
 * Errors:   400 invalid input, 401 invalid email or password
 */
export async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    throw new HttpError(400, "Please enter your email and password.");
  }

  const result = await query(
    `SELECT id, name, email, password_hash, created_at
     FROM users
     WHERE email = $1`,
    [email.trim().toLowerCase()]
  );
  const row = result.rows[0];

  const passwordMatches = await verifyPassword(password, row?.password_hash ?? dummyPasswordHash);
  if (!row || !passwordMatches) {
    throw new HttpError(401, "Invalid email or password.");
  }

  const user = toUserProfile(row);
  setAuthCookie(res, user.id);
  res.json({ user });
}

/**
 * POST /api/auth/logout
 * Success:  204
 */
export function logout(_req, res) {
  clearAuthCookie(res);
  res.status(204).end();
}

/**
 * GET /api/auth/me
 * Success:  200 { user: { id, name, email, createdAt } }
 * Errors:   401 not logged in
 */
export async function getCurrentUser(req, res) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    throw new HttpError(401, "Not logged in");
  }

  const result = await query(
    `SELECT id, name, email, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  // Valid token, but the account no longer exists.
  if (result.rows.length === 0) {
    clearAuthCookie(res);
    throw new HttpError(401, "Not logged in");
  }

  res.json({ user: toUserProfile(result.rows[0]) });
}
