import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { OTP_RESEND_SECONDS } from "@/config/env";
import { AppApiError, normalizeApiError, toAuthErrorInfo } from "@/lib/api";
import {
  clearStoredSessionToken,
  getStoredSessionToken,
  setStoredSessionToken,
} from "@/lib/secureToken";
import { authService } from "@/services/authService";
import { userService } from "@/services/userService";
import {
  isProfileComplete,
  type AuthErrorInfo,
  type AuthState,
  type AuthUser,
} from "@/types/auth";

const initialState: AuthState = {
  user: null,
  token: null,
  status: "idle",
  isInitialized: false,
  pendingEmail: null,
  otpResendExpiresAt: null,
  sendingOtp: false,
  verifyingOtp: false,
  updatingProfile: false,
  signingOut: false,
  error: null,
  restoreError: null,
};

function clearAuthFields(state: AuthState): void {
  state.user = null;
  state.token = null;
  state.status = "unauthenticated";
  state.error = null;
  state.restoreError = null;
  state.pendingEmail = null;
  state.otpResendExpiresAt = null;
}

export const sendOtp = createAsyncThunk<
  { email: string; resendExpiresAt: number },
  string,
  { rejectValue: AuthErrorInfo }
>("auth/sendOtp", async (email, { rejectWithValue }) => {
  try {
    await authService.sendOtp(email);
    return {
      email,
      resendExpiresAt: Date.now() + OTP_RESEND_SECONDS * 1000,
    };
  } catch (error) {
    return rejectWithValue(toAuthErrorInfo(normalizeApiError(error)));
  }
});

export const verifyOtp = createAsyncThunk<
  { user: AuthUser; token: string },
  { email: string; otp: string },
  { rejectValue: AuthErrorInfo }
>("auth/verifyOtp", async ({ email, otp }, { dispatch, rejectWithValue }) => {
  let savedToken = false;
  try {
    const { token } = await authService.verifyOtp(email, otp);
    await setStoredSessionToken(token);
    savedToken = true;
    dispatch(setSessionToken(token));

    const session = await authService.getSession();
    if (!session) {
      throw new AppApiError(
        "SESSION_NOT_FOUND",
        "Your verification succeeded, but we couldn't load your session. Please try again.",
      );
    }

    return { user: session.user, token };
  } catch (error) {
    if (savedToken) {
      await clearStoredSessionToken().catch(() => undefined);
      dispatch(setSessionToken(null));
    }
    return rejectWithValue(toAuthErrorInfo(normalizeApiError(error)));
  }
});

export const fetchSession = createAsyncThunk<
  AuthUser | null,
  void,
  { rejectValue: { error: AuthErrorInfo; isTransient: boolean } }
>("auth/fetchSession", async (_, { rejectWithValue }) => {
  try {
    const session = await authService.getSession();
    return session?.user ?? null;
  } catch (error) {
    const normalized = normalizeApiError(error);
    if (normalized.status === 401) {
      return null;
    }
    return rejectWithValue({
      error: toAuthErrorInfo(normalized),
      isTransient: normalized.isTransient,
    });
  }
});

export const restoreSession = createAsyncThunk<
  { status: "authenticated"; user: AuthUser; token: string } | { status: "unauthenticated" },
  void,
  { rejectValue: { error: AuthErrorInfo; isTransient: boolean } }
>("auth/restoreSession", async (_, { dispatch, rejectWithValue }) => {
  let storedToken: string | null = null;
  try {
    storedToken = await getStoredSessionToken();
  } catch {
    return { status: "unauthenticated" };
  }

  if (!storedToken) {
    return { status: "unauthenticated" };
  }

  dispatch(setSessionToken(storedToken));

  try {
    const session = await authService.getSession();
    if (!session) {
      await clearStoredSessionToken().catch(() => undefined);
      return { status: "unauthenticated" };
    }
    return { status: "authenticated", user: session.user, token: storedToken };
  } catch (error) {
    const normalized = normalizeApiError(error);
    if (normalized.status === 401) {
      await clearStoredSessionToken().catch(() => undefined);
      return { status: "unauthenticated" };
    }
    // Preserve potentially valid token during temporary outages or network errors.
    return rejectWithValue({
      error: toAuthErrorInfo(normalized),
      isTransient: true,
    });
  }
});

export const updateProfile = createAsyncThunk<
  AuthUser,
  { name: string },
  { rejectValue: AuthErrorInfo }
>("auth/updateProfile", async ({ name }, { rejectWithValue }) => {
  try {
    await userService.updateDisplayName(name);
    const session = await authService.getSession();
    if (!session) {
      throw new AppApiError(
        "UNAUTHORIZED",
        "Your session has expired. Please sign in again.",
        { status: 401 },
      );
    }
    return session.user;
  } catch (error) {
    return rejectWithValue(toAuthErrorInfo(normalizeApiError(error)));
  }
});

export const signOut = createAsyncThunk<
  void,
  void,
  { rejectValue: AuthErrorInfo }
>("auth/signOut", async (_, { rejectWithValue }) => {
  try {
    await authService.signOut();
  } catch (error) {
    const normalized = normalizeApiError(error);
    // If the server session is already gone, proceed with clearing local credentials.
    if (normalized.status !== 401) {
      return rejectWithValue(toAuthErrorInfo(normalized));
    }
  }
  await clearStoredSessionToken().catch(() => undefined);
});

export const clearSessionLocally = createAsyncThunk<void, void>(
  "auth/clearSessionLocally",
  async () => {
    await clearStoredSessionToken().catch(() => undefined);
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSessionToken(state, action: PayloadAction<string | null>) {
      state.token = action.payload;
    },
    clearAuthError(state) {
      state.error = null;
    },
    clearPendingEmail(state) {
      state.pendingEmail = null;
      state.otpResendExpiresAt = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendOtp.pending, (state) => {
        state.sendingOtp = true;
        state.error = null;
      })
      .addCase(sendOtp.fulfilled, (state, action) => {
        state.sendingOtp = false;
        state.pendingEmail = action.payload.email;
        state.otpResendExpiresAt = action.payload.resendExpiresAt;
      })
      .addCase(sendOtp.rejected, (state, action) => {
        state.sendingOtp = false;
        state.error = action.payload ?? {
          code: "SEND_OTP_FAILED",
          message: "Couldn't send verification code.",
        };
      })
      .addCase(verifyOtp.pending, (state) => {
        state.verifyingOtp = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.verifyingOtp = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.status = "authenticated";
        state.isInitialized = true;
        state.pendingEmail = null;
        state.otpResendExpiresAt = null;
        state.restoreError = null;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.verifyingOtp = false;
        state.error = action.payload ?? {
          code: "VERIFY_OTP_FAILED",
          message: "Couldn't verify that code.",
        };
      })
      .addCase(fetchSession.fulfilled, (state, action) => {
        if (!action.payload) {
          clearAuthFields(state);
          return;
        }
        state.user = action.payload;
        state.status = "authenticated";
      })
      .addCase(restoreSession.pending, (state) => {
        state.restoreError = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isInitialized = true;
        state.restoreError = null;
        if (action.payload.status === "authenticated") {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.status = "authenticated";
        } else {
          clearAuthFields(state);
        }
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.isInitialized = true;
        state.status = "offline";
        state.restoreError = action.payload?.error ?? {
          code: "RESTORE_FAILED",
          message: "Unable to restore your session right now.",
        };
      })
      .addCase(updateProfile.pending, (state) => {
        state.updatingProfile = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.updatingProfile = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.updatingProfile = false;
        state.error = action.payload ?? {
          code: "PROFILE_UPDATE_FAILED",
          message: "Couldn't update your profile.",
        };
      })
      .addCase(signOut.pending, (state) => {
        state.signingOut = true;
        state.error = null;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.signingOut = false;
        clearAuthFields(state);
        state.isInitialized = true;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.signingOut = false;
        state.error = action.payload ?? {
          code: "SIGN_OUT_FAILED",
          message: "Couldn't sign out right now.",
        };
      })
      .addCase(clearSessionLocally.fulfilled, (state) => {
        state.signingOut = false;
        clearAuthFields(state);
        state.isInitialized = true;
      });
  },
});

export const { setSessionToken, clearAuthError, clearPendingEmail } =
  authSlice.actions;

export const selectAuthState = (state: { auth: AuthState }) => state.auth;
export const selectAuthUser = (state: { auth: AuthState }) => state.auth.user;
export const selectAuthToken = (state: { auth: AuthState }) => state.auth.token;
export const selectAuthStatus = (state: { auth: AuthState }) => state.auth.status;
export const selectIsAuthInitialized = (state: { auth: AuthState }) =>
  state.auth.isInitialized;
export const selectNeedsProfileSetup = (state: { auth: AuthState }) =>
  state.auth.status === "authenticated" && !isProfileComplete(state.auth.user);
export const selectIsFullyAuthenticated = (state: { auth: AuthState }) =>
  state.auth.status === "authenticated" && isProfileComplete(state.auth.user);

export default authSlice.reducer;
