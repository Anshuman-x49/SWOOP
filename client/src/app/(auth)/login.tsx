import React from "react";
import { StyleSheet, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { Mail } from "lucide-react-native";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { SwoopLogo } from "@/components/ui/SwoopLogo";
import { TextInputField } from "@/components/ui/TextInputField";
import {
  emailFormSchema,
  type EmailFormParsed,
  type EmailFormValues,
} from "@/lib/validation";
import { clearAuthError, selectAuthState, sendOtp } from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { colors, spacing } from "@/theme";

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { sendingOtp, error } = useAppSelector(selectAuthState);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailFormValues, unknown, EmailFormParsed>({
    resolver: zodResolver(emailFormSchema),
    defaultValues: { email: "" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values: EmailFormParsed) => {
    if (sendingOtp) return;
    const result = await dispatch(sendOtp(values.email));
    if (sendOtp.fulfilled.match(result)) {
      router.push({
        pathname: "/(auth)/verify-otp",
        params: { email: result.payload.email },
      });
    }
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding padded>
      <View style={styles.content}>
        <View style={styles.brandSection}>
          <SwoopLogo size={48} showWordmark wordmarkSize={24} />
        </View>

        <View style={styles.headingSection}>
          <AppText variant="display" style={styles.heading}>
            {"Welcome to\nSWOOP"}
          </AppText>
          <AppText variant="body" color="textSecondary" style={styles.subtitle}>
            Enter your email to get started.
          </AppText>
        </View>

        <View style={styles.formSection}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInputField
                value={value}
                onChangeText={(text) => {
                  if (error) dispatch(clearAuthError());
                  onChange(text);
                }}
                onBlur={onBlur}
                placeholder="you@example.com"
                keyboardType="email-address"
                inputMode="email"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="send"
                editable={!sendingOtp}
                onSubmitEditing={() => {
                  void handleSubmit(onSubmit)();
                }}
                error={errors.email?.message}
                accessibilityLabel="Email address"
                leftSlot={
                  <Mail size={19} color={colors.textPrimary} strokeWidth={1.85} />
                }
              />
            )}
          />

          {error ? (
            <View style={styles.errorWrap}>
              <ErrorBanner message={error.message} />
            </View>
          ) : null}
        </View>

        <View style={styles.spacer} />

        <View style={styles.footer}>
          <Button
            label="Send OTP"
            loading={sendingOtp}
            onPress={() => {
              void handleSubmit(onSubmit)();
            }}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: spacing.huge * 1.4,
    paddingBottom: spacing.xxl,
  },
  brandSection: {
    marginBottom: spacing.huge + spacing.sm,
  },
  headingSection: {
    marginBottom: spacing.xxl + spacing.xs,
  },
  heading: {
    marginBottom: spacing.md,
  },
  subtitle: {
    lineHeight: 22,
  },
  formSection: {
    width: "100%",
  },
  errorWrap: {
    marginTop: spacing.md,
  },
  spacer: {
    flex: 1,
    minHeight: spacing.xxxl,
  },
  footer: {
    paddingTop: spacing.lg,
  },
});
