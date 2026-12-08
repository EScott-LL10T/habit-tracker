import { getUserIdFromRequest } from "../utils/authToken.js";
import { HttpError } from "../utils/HttpError.js";

// Rejects the request with 401 unless it has a valid auth cookie.
// On success, sets req.userId for the route handlers.
export function requireAuth(req, _res, next) {
  const userId = getUserIdFromRequest(req);
  if (!userId) {
    return next(new HttpError(401, "Not logged in"));
  }
  req.userId = userId;
  next();
}
