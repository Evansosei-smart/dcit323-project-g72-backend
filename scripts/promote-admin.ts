
import mongoose from "mongoose";
import { env } from "../src/config/env";
import { User } from "../src/models/user.model";

async function promoteAdmin() {
  try {
    if (!env.mongoUri) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(env.mongoUri);

    const email = "campusfixtest@example.com";

    const user = await User.findOneAndUpdate(
      { email },
      { $set: { role: "admin" } },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new Error("User not found. Register the account first.");
    }

    console.log(`Successfully promoted ${user.email} to admin.`);
  } catch (error) {
    console.error("Admin setup failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

promoteAdmin();
