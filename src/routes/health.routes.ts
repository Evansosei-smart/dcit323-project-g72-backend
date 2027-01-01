import { Router } from "express";
import { getDatabaseStatus } from "../config/database";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CampusFix API is running.",
    data: {
      service: "campusfix-backend",
      environment: process.env.NODE_ENV ?? "development",
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString()
    }
  });
});

export default router;
