import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { colors, radii, sizes, spacing } from "@/theme";

interface UnreadBadgeProps {
  count: number;
}

export function UnreadBadge({ count }: UnreadBadgeProps) {
  if (count <= 0) return null;
  const label = count > 99 ? "99+" : String(count);

  return (
    <View
      style={styles.badge}
      accessibilityLabel={`${count} unread ${count === 1 ? "message" : "messages"}`}
    >
      <AppText variant="microBold" style={styles.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: sizes.badgeMin,
    height: sizes.badgeMin,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.xs + 1,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: colors.textOnAccent,
  },
});
