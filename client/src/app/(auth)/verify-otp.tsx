import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Redirect, router, useLocalSearchParams } from "expo-router";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { OtpInput } from "@/components/auth/OtpInput";
import { ResendTimer } from "@/components/auth/ResendTimer";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { OTP_LENGTH } from "@/config/env";
import { otpSchema } from "@/lib/validation";
import {
  clearAuthError,
  clearPendingEmail,
  selectAuthState,
  sendOtp,
  verifyOtp,
} from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { spacing } from "@/theme";

export default function VerifyOtpScreen() {
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{ email?: string }>();
  const { pendingEmail, otpResendExpiresAt, sendingOtp, verifyingOtp, error } =
    useAppSelector(selectAuthState);

  const email = (
    typeof params.email === "string" && params.email.trim()
      ? params.email
      : pendingEmail ?? ""
  )
    .trim()
    .toLowerCase();

  const [otp, setOtp] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  if (!email) {
    return <Redirect href="/(auth)/login" />;
  }

  const handleChangeEmail = () => {
    dispatch(clearPendingEmail());
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(auth)/login");
    }
  };

  const handleVerify = async () => {
    if (verifyingOtp) return;
    const parsed = otpSchema.safeParse(otp);
    if (!parsed.success) {
      setLocalError(parsed.error.issues[0]?.message ?? "Enter all 6 digits.");
      return;
    }
    setLocalError(null);
    await dispatch(verifyOtp({ email, otp: parsed.data }));
  };

  const handleResend = async () => {
    if (sendingOtp) return;
    setLocalError(null);
    setOtp("");
    await dispatch(sendOtp(email));
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding padded>
      <View style={styles.content}>
        <AuthHeader
          onBack={handleChangeEmail}
          backAccessibilityLabel="Back to email login"
        />

        <View style={styles.headingSection}>
          <AppText variant="h1" style={styles.heading}>
            Check your email
          </AppText>
          <AppText variant="body" color="textSecondary" style={styles.subtitle}>
            We’ve sent a 6-digit verification code to{" "}
            <AppText variant="bodySemiBold" color="textPrimary">
              {email}
            </AppText>
            . Enter it below to continue.
          </AppText>
        </View>

        <View style={styles.otpSection}>
          <OtpInput
            value={otp}
            onChange={(digits) => {
              setOtp(digits);
              if (localError) setLocalError(null);
              if (error) dispatch(clearAuthError());
            }}
            editable={!verifyingOtp}
            error={localError ?? undefined}
          />
        </View>

        {error ? (
          <View style={styles.errorWrap}>
            <ErrorBanner message={error.message} />
          </View>
        ) : null}

        <View style={styles.actionsSection}>
          <Button
            label="Verify code"
            loading={verifyingOtp}
            disabled={otp.length !== OTP_LENGTH}
            onPress={handleVerify}
          />

          <View style={styles.resendWrap}>
            <ResendTimer
              expiresAt={otpResendExpiresAt}
              onResend={handleResend}
              loading={sendingOtp}
            />
          </View>

          <Button
            label="Change email"
            variant="ghost"
            fullWidth={false}
            disabled={verifyingOtp}
            onPress={handleChangeEmail}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: spacing.xxl,
  },
  headingSection: {
    marginTop: spacing.xl,
    marginBottom: spacing.xxxl,
  },
  heading: {
    marginBottom: spacing.md,
  },
  subtitle: {
    lineHeight: 23,
  },
  otpSection: {
    marginBottom: spacing.xl,
  },
  errorWrap: {
    marginBottom: spacing.lg,
  },
  actionsSection: {
    marginTop: spacing.md,
    alignItems: "center",
  },
  resendWrap: {
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
});
