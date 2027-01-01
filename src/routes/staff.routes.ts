import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/user.model";
import { allowRoles, requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth, allowRoles("admin"));

router.get("/", async (_req, res) => {
  try {
    const staff = await User.find({ role: "staff" })
      .select("_id name email role isActive createdAt")
      .sort({ name: 1 });
    return res.status(200).json({ count: staff.length, staff });
  } catch {
    return res.status(500).json({ message: "Could not retrieve staff directory." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body as {
      name?: string;
      email?: string;
      password?: string;
    };

    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
      return res.status(400).json({
        message: "Name, email, and a password of at least 8 characters are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const created = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: "staff",
    });

    return res.status(201).json({
      message: "Staff account created.",
      staff: {
        id: created._id,
        name: created.name,
        email: created.email,
        role: created.role,
        isActive: created.isActive,
      },
    });
  } catch {
    return res.status(500).json({ message: "Could not create staff account." });
  }
});

export default router;
