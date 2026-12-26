import jwt from "jsonwebtoken";
import { config } from "../config.js";

const { jwtSecret, tokenTtlSeconds, cookieName, cookieSameSite } = config.auth;

function cookieOptions() {
  return {
    httpOnly: true, // not readable from frontend JavaScript
    secure: config.isProduction || cookieSameSite === "none", // HTTPS required in production and for SameSite=None
    // Defaults to "none" in production for cross-site hosting (e.g. *.workers.dev + *.onrender.com).
    // Set COOKIE_SAME_SITE=lax when frontend (yourdomain.com) and backend (api.yourdomain.com) share a root domain.
    sameSite: cookieSameSite,
    path: "/",
  };
}

export function setAuthCookie(res, userId) {
  const token = jwt.sign({}, jwtSecret, {
    subject: userId,
    expiresIn: tokenTtlSeconds,
  });
  res.cookie(cookieName, token, {
    ...cookieOptions(),
    maxAge: tokenTtlSeconds * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(cookieName, cookieOptions());
}

/** Returns the user id from the request's auth cookie, or null if missing/invalid/expired. */
export function getUserIdFromRequest(req) {
  const token = req.cookies?.[cookieName];
  if (!token) return null;

  try {
    const payload = jwt.verify(token, jwtSecret);
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
