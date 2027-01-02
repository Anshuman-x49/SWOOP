import React, { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { AppText } from "@/components/ui/AppText";
import { OTP_LENGTH } from "@/config/env";
import { sanitizeOtpInput } from "@/lib/validation";
import { colors, radii, sizes, spacing } from "@/theme";

interface OtpInputProps {
  value: string;
  onChange: (digits: string) => void;
  length?: number;
  error?: string;
  editable?: boolean;
  autoFocus?: boolean;
}

/**
 * Six visually separated boxes backed by a single TextInput for reliable
 * focus, backspace, clipboard paste, and OS OTP autofill behavior.
 */
export function OtpInput({
  value,
  onChange,
  length = OTP_LENGTH,
  error,
  editable = true,
  autoFocus = true,
}: OtpInputProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const sanitized = sanitizeOtpInput(value).slice(0, length);
  const activeIndex = Math.min(sanitized.length, length - 1);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => {
          if (editable) inputRef.current?.focus();
        }}
        accessible={false}
        style={styles.row}
      >
        {Array.from({ length }).map((_, index) => {
          const digit = sanitized[index] ?? "";
          const isActive = focused && editable && index === activeIndex;

          return (
            <View
              key={index}
              pointerEvents="none"
              style={[
                styles.box,
                isActive && styles.boxFocused,
                Boolean(error) && styles.boxError,
                !editable && styles.boxDisabled,
              ]}
            >
              <AppText variant="otpDigit" style={styles.digit}>
                {digit}
              </AppText>
            </View>
          );
        })}

        <TextInput
          ref={inputRef}
          value={sanitized}
          onChangeText={(next) => onChange(sanitizeOtpInput(next).slice(0, length))}
          keyboardType="number-pad"
          inputMode="numeric"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          maxLength={length}
          editable={editable}
          autoFocus={autoFocus}
          caretHidden
          selectTextOnFocus={false}
          contextMenuHidden={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={`Enter ${length}-digit verification code`}
          accessibilityHint="Type or paste the verification code from your email"
          style={styles.hiddenInput}
        />
      </Pressable>

      {error ? (
        <AppText variant="caption" color="error" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  row: {
    position: "relative",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  box: {
    flex: 1,
    height: sizes.otpBoxHeight,
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  boxFocused: {
    borderColor: colors.accent,
    borderWidth: 1.5,
  },
  boxError: {
    borderColor: colors.error,
  },
  boxDisabled: {
    opacity: 0.6,
  },
  digit: {
    color: colors.textPrimary,
  },
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0.015,
    color: colors.transparent,
    backgroundColor: colors.transparent,
  },
  errorText: {
    marginTop: spacing.sm,
    textAlign: "center",
  },
});
