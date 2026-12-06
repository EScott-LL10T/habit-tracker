import jwt from "jsonwebtoken";
import { config } from "../config.js";

const { jwtSecret, tokenTtlSeconds, cookieName } = config.auth;

function cookieOptions() {
  return {
    httpOnly: true, // not readable from frontend JavaScript
    secure: config.isProduction, // HTTPS only in production
    // Production frontend (GitHub Pages) and backend will be on different sites,
    // which requires SameSite=None. Locally the Vite proxy keeps them same-origin.
    sameSite: config.isProduction ? "none" : "lax",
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
