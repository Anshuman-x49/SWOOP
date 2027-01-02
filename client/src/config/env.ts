const rawApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim() ?? "";

/** Normalized backend base URL without trailing slash. Empty when unconfigured. */
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, "");

export const API_TIMEOUT_MS = 15_000;

export function getOrigin(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export const TRUSTED_API_ORIGIN = API_BASE_URL ? getOrigin(API_BASE_URL) : null;

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;
