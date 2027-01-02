import React from "react";
import { StyleSheet, View } from "react-native";
import { AlertCircle } from "lucide-react-native";
import { AppText } from "@/components/ui/AppText";
import { colors, radii, sizes, spacing } from "@/theme";

interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <AlertCircle size={18} color={colors.error} strokeWidth={2} />
      <AppText variant="caption" color="error" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.errorSurface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.errorBorder,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  text: {
    flex: 1,
  },
});
