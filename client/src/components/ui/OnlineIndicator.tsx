import React from "react";
import { StyleSheet, View } from "react-native";
import { colors, radii, sizes } from "@/theme";

interface OnlineIndicatorProps {
  online: boolean;
  size?: number;
  withBorder?: boolean;
}

export function OnlineIndicator({
  online,
  size = sizes.onlineDotMd,
  withBorder = true,
}: OnlineIndicatorProps) {
  return (
    <View
      accessibilityLabel={online ? "Online" : "Offline"}
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: radii.pill,
          backgroundColor: online ? colors.online : colors.offline,
          borderWidth: withBorder ? 2 : 0,
          borderColor: colors.background,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  dot: {
    flexShrink: 0,
  },
});
