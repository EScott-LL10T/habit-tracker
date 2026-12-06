import { config } from "./config.js";
import app from "./app.js";
import { checkDatabaseConnection, closePool } from "./db.js";

const server = app.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});

checkDatabaseConnection()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch((err) => {
    // Keep the server running so /api/health can report the problem.
    console.error(
      "Could not connect to PostgreSQL. Is the Docker container running? (docker compose up -d)\n",
      err.message
    );
  });

function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
