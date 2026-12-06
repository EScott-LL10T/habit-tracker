import { Router } from "express";
import {
  listHabits,
  createHabit,
  deleteHabit,
  addCompletion,
  removeCompletion,
} from "../controllers/habitsController.js";

const router = Router();

// TODO: protect these routes with auth middleware once login is implemented.

router.get("/", listHabits);
router.post("/", createHabit);
router.delete("/:habitId", deleteHabit);

router.put("/:habitId/completions/:date", addCompletion);
router.delete("/:habitId/completions/:date", removeCompletion);

export default router;
