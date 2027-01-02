export interface AuthUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthSession {
  id: string;
  userId: string;
  expiresAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetSessionResponse {
  session: AuthSession;
  user: AuthUser;
}

export interface AuthErrorInfo {
  code: string;
  message: string;
}

export type AuthStatus =
  | "idle"
  | "unauthenticated"
  | "authenticated"
  | "offline";

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  status: AuthStatus;
  isInitialized: boolean;
  pendingEmail: string | null;
  otpResendExpiresAt: number | null;
  sendingOtp: boolean;
  verifyingOtp: boolean;
  updatingProfile: boolean;
  signingOut: boolean;
  error: AuthErrorInfo | null;
  restoreError: AuthErrorInfo | null;
}

/**
 * Better Auth's email-otp sign-in creates new users with an empty name string,
 * so a trimmed non-empty server name reliably indicates completed onboarding.
 */
export function isProfileComplete(user: AuthUser | null | undefined): boolean {
  return Boolean(user && typeof user.name === "string" && user.name.trim().length > 0);
}
