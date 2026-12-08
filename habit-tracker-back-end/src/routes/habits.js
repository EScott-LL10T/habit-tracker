import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  listHabits,
  createHabit,
  deleteHabit,
  addCompletion,
  removeCompletion,
} from "../controllers/habitsController.js";

const router = Router();

router.use(requireAuth);

router.get("/", listHabits);
router.post("/", createHabit);
router.delete("/:habitId", deleteHabit);

router.put("/:habitId/completions/:date", addCompletion);
router.delete("/:habitId/completions/:date", removeCompletion);

export default router;
