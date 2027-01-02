import React from "react";
import { StyleSheet, View } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { IconButton } from "@/components/ui/IconButton";
import { colors, sizes, spacing } from "@/theme";

interface AuthHeaderProps {
  onBack?: () => void;
  backAccessibilityLabel?: string;
}

export function AuthHeader({
  onBack,
  backAccessibilityLabel = "Go back",
}: AuthHeaderProps) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <IconButton
          accessibilityLabel={backAccessibilityLabel}
          onPress={onBack}
          icon={<ArrowLeft size={22} color={colors.textPrimary} strokeWidth={2} />}
          style={styles.backButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: sizes.iconButton + spacing.sm,
    justifyContent: "center",
    marginHorizontal: -spacing.sm,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  backButton: {
    alignSelf: "flex-start",
  },
});
