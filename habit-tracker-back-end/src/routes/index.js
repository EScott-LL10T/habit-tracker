import { Router } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import habitsRouter from "./habits.js";

const router = Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/habits", habitsRouter);

export default router;
