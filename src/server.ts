import app from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(env.port, () => {
      console.log(`CampusFix API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start CampusFix API:", error);
    process.exit(1);
  }
}

void startServer();
