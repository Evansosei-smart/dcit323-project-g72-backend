import { Schema, model, models } from "mongoose";

export type UserRole = "student" | "staff" | "admin";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["student", "staff", "admin"], default: "student", required: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const User = models.User || model("User", userSchema);
