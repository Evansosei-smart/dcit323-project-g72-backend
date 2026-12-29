import { Router } from "express";
import { getCurrentUser, login, register } from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { loginRateLimiter, registerRateLimiter } from "../middleware/rate-limit";

const router = Router();

router.post("/register", registerRateLimiter, register);
router.post("/login", loginRateLimiter, login);
router.get("/me", requireAuth, getCurrentUser);

export default router;
