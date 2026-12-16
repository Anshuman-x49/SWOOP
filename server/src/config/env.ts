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
}

const env: Readonly<Env> = {
  nodeEnv: requireEnv("NODE_ENV"),
  port: parseInt(requireEnv("PORT")) || 3000,
  mongoUri: requireEnv("MONGO_URI"),
};

export default env;
