import dotenv from "dotenv";

dotenv.config();

function getNumber(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const rawJwtSecret = process.env.JWT_SECRET?.trim();

if (nodeEnv === "production" && (!rawJwtSecret || rawJwtSecret.length < 16)) {
  throw new Error(
    "JWT_SECRET must be configured with a strong secret (at least 16 characters) in production."
  );
}

export const env = {
  nodeEnv,
  port: getNumber(process.env.PORT, 5000),
  mongoUri: process.env.MONGODB_URI,
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  jwtSecret: rawJwtSecret || "development-only-change-this-secret",
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || "",
};

if (!env.mongoUri) {
  console.warn("MONGODB_URI is not set. The API will start, but database-backed features will be unavailable.");
}

if (!rawJwtSecret && nodeEnv !== "production") {
  console.warn("JWT_SECRET is not set. Using the development fallback.");
}
