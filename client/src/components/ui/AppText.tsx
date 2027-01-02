import React from "react";
import { Text, type TextProps } from "react-native";
import { colors, typography, type AppColor, type TypographyVariant } from "@/theme";

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: AppColor;
}

export function AppText({
  variant = "body",
  color = "textPrimary",
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      style={[typography[variant], { color: colors[color] }, style]}
      {...props}
    />
  );
}
