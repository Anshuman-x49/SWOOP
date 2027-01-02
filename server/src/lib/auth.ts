import { betterAuth } from "better-auth";
import { expo } from "@better-auth/expo";
import { APIError } from "better-auth/api";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { emailOTP } from "better-auth/plugins";
import { db } from "../config/db.js";
import env from "../config/env.js";
import { sendOtpEmail } from "../services/otp.service.js";
import { userSchema } from "../schemas/user.schema.js";

/**
 * Shared Better Auth instance for HTTP and socket session authentication.
 * It uses the same MongoDB connection and validates user profile writes.
 */
export const auth = betterAuth({
  baseURL: env.betterAuthUrl,
  secret: env.betterAuthSecret,
  database: mongodbAdapter(db),
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const parsed = userSchema.required().safeParse(user);
          if (!parsed.success) {
            throw new APIError("BAD_REQUEST", {
              message: parsed.error.issues[0]?.message ?? "Invalid user data",
            });
          }
          return { data: parsed.data };
        },
      },
      update: {
        before: async (user) => {
          const parsed = userSchema.safeParse(user);
          if (!parsed.success) {
            throw new APIError("BAD_REQUEST", {
              message: parsed.error.issues[0]?.message ?? "Invalid user data",
            });
          }
          return { data: parsed.data };
        },
      },
    },
  },
  plugins: [
    expo(),
    emailOTP({
      storeOTP: "hashed",
      async sendVerificationOTP({ email, otp }) {
        await sendOtpEmail(email, otp);
      },
    }),
  ],
  trustedOrigins: [
    env.frontendUrl,
  ]
});
