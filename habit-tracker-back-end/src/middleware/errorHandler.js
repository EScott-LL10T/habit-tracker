export function notFound(_req, res) {
  res.status(404).json({ error: "Not found" });
}

// PostgreSQL error codes worth turning into client-facing responses.
// https://www.postgresql.org/docs/current/errcodes-appendix.html
const PG_ERRORS = {
  "23505": { status: 409, message: "Resource already exists" }, // unique_violation
  "23503": { status: 400, message: "Related resource not found" }, // foreign_key_violation
  "22P02": { status: 400, message: "Invalid input format" }, // invalid_text_representation (e.g. bad UUID)
};

// Express 5 forwards rejected promises from async handlers here automatically.
export function errorHandler(err, _req, res, _next) {
  // Malformed JSON body from express.json()
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  const pgError = err.code && PG_ERRORS[err.code];
  if (pgError) {
    return res.status(pgError.status).json({ error: pgError.message });
  }

  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    error: status >= 500 ? "Internal server error" : err.message,
  });
}
