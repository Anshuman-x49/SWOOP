import React, { useEffect, useState } from "react";
import { AppState, Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { formatCountdown, getRemainingSeconds } from "@/lib/format";
import { spacing } from "@/theme";

interface ResendTimerProps {
  expiresAt: number | null;
  onResend: () => void;
  loading?: boolean;
}

/**
 * Timestamp-based countdown so remaining time stays accurate after the app
 * returns from the background.
 */
export function ResendTimer({
  expiresAt,
  onResend,
  loading = false,
}: ResendTimerProps) {
  const [remaining, setRemaining] = useState(() => getRemainingSeconds(expiresAt));

  useEffect(() => {
    const sync = () => setRemaining(getRemainingSeconds(expiresAt));
    sync();

    if (!expiresAt) return;

    const interval = setInterval(sync, 1000);
    const appStateSub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        sync();
      }
    });

    return () => {
      clearInterval(interval);
      appStateSub.remove();
    };
  }, [expiresAt]);

  if (remaining > 0) {
    return (
      <View style={styles.container} accessibilityLiveRegion="polite">
        <AppText variant="body" color="textSecondary" style={styles.text}>
          Resend code in{" "}
          <AppText variant="bodySemiBold" color="textPrimary">
            {formatCountdown(remaining)}
          </AppText>
        </AppText>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: loading, busy: loading }}
      disabled={loading}
      onPress={onResend}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <AppText variant="bodyMedium" color="accent" style={styles.text}>
        {loading ? "Sending code..." : "Resend code"}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
});
