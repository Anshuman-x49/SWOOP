import { configureStore } from "@reduxjs/toolkit";
import { setupApiInterceptors } from "@/lib/api";
import authReducer, {
  clearSessionLocally,
  signOut,
} from "@/store/authSlice";
import chatReducer, { resetChatState } from "@/store/chatSlice";

function redactSensitiveAction<A extends { type: string; payload?: unknown; meta?: unknown }>(
  action: A,
): A {
  const sanitized: A = { ...action };

  if (
    sanitized.payload &&
    typeof sanitized.payload === "object" &&
    "token" in (sanitized.payload as Record<string, unknown>)
  ) {
    sanitized.payload = {
      ...(sanitized.payload as Record<string, unknown>),
      token: "[REDACTED]",
    };
  }

  if (
    sanitized.meta &&
    typeof sanitized.meta === "object" &&
    "arg" in (sanitized.meta as Record<string, unknown>)
  ) {
    const meta = sanitized.meta as Record<string, unknown>;
    if (meta.arg && typeof meta.arg === "object" && "otp" in (meta.arg as Record<string, unknown>)) {
      sanitized.meta = {
        ...meta,
        arg: {
          ...(meta.arg as Record<string, unknown>),
          otp: "[REDACTED]",
        },
      };
    }
  }

  return sanitized;
}

export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
  },
  devTools: __DEV__
    ? {
        actionSanitizer: redactSensitiveAction,
        stateSanitizer: (state) => {
          const s = state as { auth?: { token?: string | null } };
          if (!s.auth?.token) return state;
          return {
            ...s,
            auth: {
              ...s.auth,
              token: "[REDACTED]",
            },
          } as typeof state;
        },
      }
    : false,
});

let apiInitialized = false;

export function initializeApiClient(): void {
  if (apiInitialized) return;
  apiInitialized = true;

  setupApiInterceptors({
    getToken: () => store.getState().auth.token,
    onUnauthorized: async () => {
      store.dispatch(resetChatState());
      await store.dispatch(clearSessionLocally());
    },
  });
}

export async function performSignOut(): Promise<{ ok: true } | { ok: false; message: string }> {
  const result = await store.dispatch(signOut());
  if (signOut.fulfilled.match(result)) {
    store.dispatch(resetChatState());
    return { ok: true };
  }
  return {
    ok: false,
    message: result.payload?.message ?? "Couldn't sign out right now.",
  };
}

export async function performLocalSessionReset(): Promise<void> {
  store.dispatch(resetChatState());
  await store.dispatch(clearSessionLocally());
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
