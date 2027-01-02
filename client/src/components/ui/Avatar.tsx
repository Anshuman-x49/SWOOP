import React from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { AppText } from "@/components/ui/AppText";
import { OnlineIndicator } from "@/components/ui/OnlineIndicator";
import { getInitials } from "@/lib/format";
import { colors, fontFamilies, radii, sizes } from "@/theme";

interface AvatarProps {
  name?: string | null;
  uri?: string | null;
  size?: number;
  showOnlineDot?: boolean;
  isOnline?: boolean;
}

export function Avatar({
  name,
  uri,
  size = sizes.avatarMd,
  showOnlineDot = false,
  isOnline = false,
}: AvatarProps) {
  const fontSize = Math.max(13, Math.round(size * 0.34));
  const dotSize = size >= 48 ? sizes.onlineDotMd : sizes.onlineDotSm;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: radii.pill,
          },
        ]}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={styles.image}
            contentFit="cover"
            transition={150}
            accessibilityLabel={name ? `${name}'s avatar` : "Profile picture"}
          />
        ) : (
          <AppText
            style={{
              fontFamily: fontFamilies.headingSemiBold,
              fontSize,
              lineHeight: Math.round(fontSize * 1.2),
              color: colors.accent,
            }}
          >
            {getInitials(name)}
          </AppText>
        )}
      </View>
      {showOnlineDot ? (
        <View style={styles.dotPosition}>
          <OnlineIndicator online={isOnline} size={dotSize} withBorder />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    flexShrink: 0,
  },
  circle: {
    backgroundColor: colors.sentBubble,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  dotPosition: {
    position: "absolute",
    right: 0,
    bottom: 0,
  },
});
