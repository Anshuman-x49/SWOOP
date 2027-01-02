import {
  AppApiError,
  api,
  assertApiConfigured,
  extractSetAuthToken,
  normalizeApiError,
} from "@/lib/api";
import type { GetSessionResponse } from "@/types/auth";

export const authService = {
  async sendOtp(email: string): Promise<void> {
    assertApiConfigured();
    try {
      await api.post("/api/auth/email-otp/send-verification-otp", {
        email,
        type: "sign-in",
      });
    } catch (error) {
      throw normalizeApiError(error, "Couldn't send verification code.");
    }
  },

  async verifyOtp(email: string, otp: string): Promise<{ token: string }> {
    assertApiConfigured();
    try {
      const response = await api.post("/api/auth/sign-in/email-otp", {
        email,
        otp,
      });

      const bearerToken = extractSetAuthToken(response.headers);
      if (!bearerToken) {
        throw new AppApiError(
          "BEARER_TOKEN_MISSING",
          "The server did not return a bearer session token (set-auth-token). Ensure Better Auth's bearer plugin is enabled.",
        );
      }

      return { token: bearerToken };
    } catch (error) {
      throw normalizeApiError(error, "Couldn't verify that code.");
    }
  },

  async getSession(): Promise<GetSessionResponse | null> {
    assertApiConfigured();
    try {
      const response = await api.get<GetSessionResponse | null>(
        "/api/auth/get-session",
      );
      if (!response.data || !response.data.user || !response.data.session) {
        return null;
      }
      return response.data;
    } catch (error) {
      throw normalizeApiError(error, "Couldn't verify your session.");
    }
  },

  async signOut(): Promise<void> {
    assertApiConfigured();
    try {
      await api.post("/api/auth/sign-out", {});
    } catch (error) {
      throw normalizeApiError(error, "Couldn't sign out right now.");
    }
  },
};
