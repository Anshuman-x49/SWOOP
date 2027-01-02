import "dotenv/config";

/**
 * Reads a required environment variable or stops startup with a clear error.
 *
 * @param name - Environment variable name.
 * @returns The configured value.
 * @throws When the variable is missing or empty.
 */
function requireEnv(name: string): string | never {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environmental variable: ${name}`);
  }
  return value;
}

interface Env {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  frontendUrl: string;
  betterAuthUrl: string;
  betterAuthSecret: string;
  brevoKey: string;
  brevoFromEmail: string;
  brevoFromName: string;
}

const env: Readonly<Env> = {
  nodeEnv: requireEnv("NODE_ENV"),
  port: parseInt(requireEnv("PORT")) || 3000,
  mongoUri: requireEnv("MONGO_URI"),
  frontendUrl: requireEnv("FRONTEND_URL"),
  betterAuthUrl: requireEnv("BETTER_AUTH_URL"),
  betterAuthSecret: requireEnv("BETTER_AUTH_SECRET"),
  brevoKey: requireEnv("BREVO_KEY"),
  brevoFromEmail: requireEnv("BREVO_FROM_EMAIL"),
  brevoFromName: process.env.BREVO_FROM_NAME ?? "SWOOP",
};

export default env;
