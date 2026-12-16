import "dotenv/config";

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
  brevoKey: string;
  brevoFromEmail: string;
  brevoFromName: string;
}

const env: Readonly<Env> = {
  nodeEnv: requireEnv("NODE_ENV"),
  port: parseInt(requireEnv("PORT")) || 3000,
  mongoUri: requireEnv("MONGO_URI"),
  brevoKey: requireEnv("BREVO_KEY"),
  brevoFromEmail: requireEnv("BREVO_FROM_EMAIL"),
  brevoFromName: process.env.BREVO_FROM_NAME ?? "SWOOP",
};

export default env;
