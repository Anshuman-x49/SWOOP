import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { AppText } from "@/components/ui/AppText";
import { colors, spacing } from "@/theme";

interface SwoopLogoProps {
  size?: number;
  showWordmark?: boolean;
  wordmarkSize?: number;
}

/**
 * Curved speech-bubble mark inspired by a fast swooping motion.
 * Usable standalone or paired with the uppercase SWOOP wordmark.
 */
export function SwoopLogo({
  size = 36,
  showWordmark = false,
  wordmarkSize,
}: SwoopLogoProps) {
  const height = Math.round(size * 0.78);

  return (
    <View style={styles.container} accessibilityLabel="SWOOP">
      <Svg
        width={size}
        height={height}
        viewBox="0 0 64 50"
        fill="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Path
          d="M14.5 29.8C10.2 27.9 8.2 24.4 8.8 20.4C9.8 13.7 20.4 7.8 34.4 6.5C47.7 5.2 58.2 9.4 58.8 16.2C59.4 22.8 49.4 29.4 35.6 31.2C28.8 32.1 22.6 31.8 17.8 30.8L5.2 42.5L13.2 29.2L14.5 29.8ZM17.6 25.1C21.8 26.8 28.4 27.1 35 26.2C45.3 24.8 52.8 20.6 52.4 16.7C52 12.8 44.3 10.6 34.4 11.7C24 12.8 15.8 17.1 15.2 21C14.9 22.8 15.8 24.3 17.6 25.1Z"
          fill={colors.accent}
          fillRule="evenodd"
          clipRule="evenodd"
        />
      </Svg>
      {showWordmark ? (
        <AppText
          variant="wordmark"
          style={[
            styles.wordmark,
            wordmarkSize
              ? {
                  fontSize: wordmarkSize,
                  lineHeight: Math.round(wordmarkSize * 1.18),
                }
              : undefined,
          ]}
        >
          SWOOP
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  wordmark: {
    color: colors.textPrimary,
  },
});
