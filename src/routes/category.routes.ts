import { Router } from "express";
import { Category } from "../models/category.model";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select("_id name description")
      .sort({ name: 1 });
    return res.status(200).json({ categories });
  } catch {
    return res.status(500).json({ message: "Could not retrieve categories." });
  }
});

export default router;
