import React from "react";
import { StyleSheet, View } from "react-native";
import { ArrowLeft, MoreVertical } from "lucide-react-native";
import { AppText } from "@/components/ui/AppText";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/IconButton";
import { OnlineIndicator } from "@/components/ui/OnlineIndicator";
import { colors, sizes, spacing } from "@/theme";

interface ConversationHeaderProps {
  name: string;
  image?: string | null;
  isOnline: boolean;
  onBack: () => void;
  onMenuPress: () => void;
}

export function ConversationHeader({
  name,
  image,
  isOnline,
  onBack,
  onMenuPress,
}: ConversationHeaderProps) {
  return (
    <View style={styles.container}>
      <IconButton
        accessibilityLabel="Back to chats"
        onPress={onBack}
        icon={<ArrowLeft size={22} color={colors.textPrimary} strokeWidth={2} />}
      />

      <Avatar name={name} uri={image} size={sizes.avatarSm} />

      <View style={styles.identity}>
        <AppText variant="bodySemiBold" numberOfLines={1}>
          {name}
        </AppText>
        <View style={styles.statusRow}>
          <OnlineIndicator online={isOnline} size={8} withBorder={false} />
          <AppText variant="caption" color="textSecondary">
            {isOnline ? "Online" : "Offline"}
          </AppText>
        </View>
      </View>

      <IconButton
        accessibilityLabel="Conversation options"
        onPress={onMenuPress}
        icon={
          <MoreVertical size={20} color={colors.textPrimary} strokeWidth={2} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  identity: {
    flex: 1,
    justifyContent: "center",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs + 1,
    marginTop: 1,
  },
});
