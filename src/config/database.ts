import mongoose from "mongoose";
import { env } from "./env";

export async function connectDatabase(): Promise<void> {
  if (!env.mongoUri) return;

  await mongoose.connect(env.mongoUri);
  console.log("MongoDB connected successfully.");
}

export function getDatabaseStatus(): "connected" | "disconnected" | "connecting" {
  if (mongoose.connection.readyState === 1) return "connected";
  if (mongoose.connection.readyState === 2) return "connecting";
  return "disconnected";
}
