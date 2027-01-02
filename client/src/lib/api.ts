import {
  AxiosHeaders,
  create,
  isAxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_BASE_URL, API_TIMEOUT_MS, TRUSTED_API_ORIGIN, getOrigin } from "@/config/env";
import type { AuthErrorInfo } from "@/types/auth";

export interface AuthenticatedRequestConfig extends InternalAxiosRequestConfig {
  _authAttached?: boolean;
}

export interface ApiInterceptorHandlers {
  getToken: () => string | null;
  onUnauthorized: () => void | Promise<void>;
  baseUrl?: string;
}

const PUBLIC_AUTH_PATHS = new Set([
  "/api/auth/email-otp/send-verification-otp",
  "/api/auth/sign-in/email-otp",
]);

const SKIP_AUTO_LOGOUT_PATHS = new Set([
  ...PUBLIC_AUTH_PATHS,
  "/api/auth/get-session",
  "/api/auth/sign-out",
]);

export const api = create({
  baseURL: API_BASE_URL || undefined,
  timeout: API_TIMEOUT_MS,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

let requestInterceptorId: number | null = null;
let responseInterceptorId: number | null = null;
let activeUnauthorizedPromise: Promise<void> | null = null;

function resolveRequestUrl(
  url: string | undefined,
  baseUrl: string,
): URL | null {
  if (!url || !baseUrl) return null;
  try {
    const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    return new URL(url, normalizedBase);
  } catch {
    return null;
  }
}

export function isTrustedApiUrl(
  url: string | undefined,
  baseUrl: string = API_BASE_URL,
  trustedOrigin: string | null = TRUSTED_API_ORIGIN,
): boolean {
  if (!url || !baseUrl || !trustedOrigin) return false;
  const resolved = resolveRequestUrl(url, baseUrl);
  if (!resolved) return false;
  return resolved.origin === trustedOrigin;
}

function getPathname(url: string | undefined, baseUrl: string): string | null {
  return resolveRequestUrl(url, baseUrl)?.pathname ?? null;
}

export function extractSetAuthToken(
  headers: unknown,
): string | null {
  if (!headers || typeof headers !== "object") return null;

  let value: unknown;
  if (headers instanceof AxiosHeaders || typeof (headers as { get?: unknown }).get === "function") {
    value = (headers as { get: (name: string) => unknown }).get("set-auth-token");
  } else {
    const record = headers as Record<string, unknown>;
    const key = Object.keys(record).find(
      (k) => k.toLowerCase() === "set-auth-token",
    );
    value = key ? record[key] : undefined;
  }

  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function setupApiInterceptors(handlers: ApiInterceptorHandlers): void {
  if (requestInterceptorId !== null) {
    api.interceptors.request.eject(requestInterceptorId);
    requestInterceptorId = null;
  }
  if (responseInterceptorId !== null) {
    api.interceptors.response.eject(responseInterceptorId);
    responseInterceptorId = null;
  }

  const baseUrl = handlers.baseUrl ?? API_BASE_URL;
  const trustedOrigin = baseUrl ? getOrigin(baseUrl) : null;

  requestInterceptorId = api.interceptors.request.use(
    (config: AuthenticatedRequestConfig) => {
      const requestBase = config.baseURL ?? baseUrl;
      if (!isTrustedApiUrl(config.url, requestBase, trustedOrigin)) {
        return config;
      }

      const pathname = getPathname(config.url, requestBase);
      if (pathname && PUBLIC_AUTH_PATHS.has(pathname)) {
        return config;
      }

      const token = handlers.getToken();
      if (token) {
        config.headers.set("Authorization", `Bearer ${token}`);
        config._authAttached = true;
      }
      return config;
    },
  );

  responseInterceptorId = api.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (isAxiosError(error) && error.response?.status === 401) {
        const config = error.config as AuthenticatedRequestConfig | undefined;
        const requestBase = config?.baseURL ?? baseUrl;
        const pathname = getPathname(config?.url, requestBase);
        const shouldLogout =
          Boolean(config?._authAttached) &&
          isTrustedApiUrl(config?.url, requestBase, trustedOrigin) &&
          !(pathname && SKIP_AUTO_LOGOUT_PATHS.has(pathname));

        if (shouldLogout && !activeUnauthorizedPromise) {
          activeUnauthorizedPromise = Promise.resolve(
            handlers.onUnauthorized(),
          ).finally(() => {
            activeUnauthorizedPromise = null;
          });
          await activeUnauthorizedPromise;
        }
      }
      return Promise.reject(error);
    },
  );
}

export class AppApiError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly isTransient: boolean;

  constructor(
    code: string,
    message: string,
    options?: { status?: number; isTransient?: boolean },
  ) {
    super(message);
    this.name = "AppApiError";
    this.code = code;
    this.status = options?.status;
    this.isTransient = options?.isTransient ?? false;
  }
}

const ERROR_MESSAGES: Record<string, string> = {
  INVALID_OTP: "That verification code is invalid. Please try again.",
  OTP_EXPIRED: "That verification code has expired. Request a new code.",
  TOO_MANY_ATTEMPTS: "Too many attempts. Please request a new code.",
  INVALID_EMAIL: "Enter a valid email address.",
  USER_NOT_FOUND: "We couldn't find an account for that email.",
  UNAUTHORIZED: "Your session has expired. Please sign in again.",
};

export function assertApiConfigured(): void {
  if (!API_BASE_URL) {
    throw new AppApiError(
      "API_NOT_CONFIGURED",
      "Backend URL is not configured. Set EXPO_PUBLIC_API_URL in your client environment.",
      { isTransient: true },
    );
  }
}

export function normalizeApiError(
  error: unknown,
  fallbackMessage = "Something went wrong. Please try again.",
): AppApiError {
  if (error instanceof AppApiError) {
    return error;
  }

  if (isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as
      | { code?: string; message?: string; error?: { code?: string; message?: string } }
      | undefined;

    if (!error.response) {
      const isTimeout = error.code === "ECONNABORTED";
      return new AppApiError(
        isTimeout ? "TIMEOUT" : "NETWORK_ERROR",
        isTimeout
          ? "Request timed out. Please check your connection and try again."
          : "Unable to reach the server. Check your internet connection.",
        { isTransient: true },
      );
    }

    const code = data?.code ?? data?.error?.code ?? (status === 401 ? "UNAUTHORIZED" : "REQUEST_FAILED");
    const serverMessage = data?.message ?? data?.error?.message;
    const message =
      ERROR_MESSAGES[code] ??
      (typeof serverMessage === "string" && serverMessage.trim()
        ? serverMessage
        : fallbackMessage);

    return new AppApiError(code, message, {
      status,
      isTransient: typeof status === "number" && status >= 500,
    });
  }

  if (error instanceof Error && error.message.trim()) {
    return new AppApiError("UNKNOWN_ERROR", error.message);
  }

  return new AppApiError("UNKNOWN_ERROR", fallbackMessage);
}

export function toAuthErrorInfo(error: AppApiError): AuthErrorInfo {
  return { code: error.code, message: error.message };
}
