import { Router } from "express";
import authMiddleware from "../../middlewares/authMiddleware.js";
import { csrfProtection } from "../../middlewares/csrfProtection.js";
import UserController from "./controller.js";
import {
  updateProfileSchema,
  createGoalSchema,
  updateGoalSchema,
  validateGoalIdParam,
  validate,
} from "./validation.js";

const router = Router();

router.use(csrfProtection);
router.use(authMiddleware);

router.get("/profile", UserController.getProfile);
router.put("/profile", validate(updateProfileSchema), UserController.updateProfile);
router.delete("/profile", UserController.deleteAccount);

router.get("/goals", UserController.getGoals);
router.post("/goals", validate(createGoalSchema), UserController.createGoal);
router.patch("/goals/:goalId", validateGoalIdParam, validate(updateGoalSchema), UserController.updateGoal);
router.delete("/goals/:goalId", validateGoalIdParam, UserController.deleteGoal);

export default router;
