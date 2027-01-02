import React from "react";
import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, radii, sizes } from "@/theme";

interface IconButtonProps extends Omit<PressableProps, "style"> {
  icon: React.ReactNode;
  accessibilityLabel: string;
  variant?: "plain" | "surface" | "accent";
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon,
  accessibilityLabel,
  variant = "plain",
  size = sizes.iconButton,
  disabled = false,
  style,
  ...props
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: radii.pill,
        },
        variant === "surface" && styles.surface,
        variant === "accent" && styles.accent,
        pressed && !disabled && variant === "plain" && styles.plainPressed,
        pressed && !disabled && variant === "surface" && styles.surfacePressed,
        pressed && !disabled && variant === "accent" && styles.accentPressed,
        disabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  surface: {
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
  },
  accent: {
    backgroundColor: colors.accent,
  },
  plainPressed: {
    backgroundColor: colors.overlay,
  },
  surfacePressed: {
    backgroundColor: colors.surfaceMuted,
  },
  accentPressed: {
    backgroundColor: colors.accentPressed,
  },
  disabled: {
    opacity: 0.45,
  },
});
