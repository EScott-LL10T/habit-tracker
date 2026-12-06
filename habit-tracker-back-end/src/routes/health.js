import { Router } from "express";
import { checkDatabaseConnection } from "../db.js";

const router = Router();

router.get("/", async (_req, res) => {
  let database = "ok";
  try {
    await checkDatabaseConnection();
  } catch {
    database = "unavailable";
  }

  res.status(database === "ok" ? 200 : 503).json({
    status: database === "ok" ? "ok" : "degraded",
    database,
    timestamp: new Date().toISOString(),
  });
});

export default router;
