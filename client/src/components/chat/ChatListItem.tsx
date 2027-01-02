import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Pin } from "lucide-react-native";
import { AppText } from "@/components/ui/AppText";
import { Avatar } from "@/components/ui/Avatar";
import { UnreadBadge } from "@/components/ui/UnreadBadge";
import { formatConversationTimestamp } from "@/lib/format";
import { colors, sizes, spacing } from "@/theme";
import type { Conversation } from "@/types/chat";

interface ChatListItemProps {
  conversation: Conversation;
  onPress: (conversationId: string) => void;
  showDivider?: boolean;
}

export function ChatListItem({
  conversation,
  onPress,
  showDivider = true,
}: ChatListItemProps) {
  const { participant, lastMessage, unreadCount, isPinned } = conversation;
  const timestamp = lastMessage
    ? formatConversationTimestamp(lastMessage.createdAt)
    : "";
  const preview = lastMessage?.body ?? "No messages yet";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Chat with ${participant.name}${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
      onPress={() => onPress(conversation.id)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Avatar
        name={participant.name}
        uri={participant.image}
        size={sizes.avatarMd}
        showOnlineDot={participant.isOnline}
        isOnline={participant.isOnline}
      />

      <View style={[styles.content, showDivider && styles.divider]}>
        <View style={styles.topLine}>
          <View style={styles.nameRow}>
            <AppText
              variant="bodySemiBold"
              numberOfLines={1}
              style={styles.name}
            >
              {participant.name}
            </AppText>
            {isPinned ? (
              <Pin
                size={13}
                color={colors.pin}
                strokeWidth={2}
                style={styles.pinIcon}
              />
            ) : null}
          </View>
          {timestamp ? (
            <AppText variant="micro" color="textSecondary" style={styles.time}>
              {timestamp}
            </AppText>
          ) : null}
        </View>

        <View style={styles.bottomLine}>
          <AppText
            variant="caption"
            color={unreadCount > 0 ? "textPrimary" : "textSecondary"}
            numberOfLines={1}
            style={styles.preview}
          >
            {preview}
          </AppText>
          <UnreadBadge count={unreadCount} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: spacing.xl,
    paddingRight: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
  },
  content: {
    flex: 1,
    paddingVertical: spacing.md + 2,
    gap: spacing.xs,
  },
  divider: {
    borderBottomWidth: sizes.borderWidth,
    borderBottomColor: colors.border,
  },
  topLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  nameRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs + 1,
  },
  name: {
    flexShrink: 1,
  },
  pinIcon: {
    flexShrink: 0,
    transform: [{ rotate: "35deg" }],
  },
  time: {
    flexShrink: 0,
  },
  bottomLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    minHeight: sizes.badgeMin,
  },
  preview: {
    flex: 1,
  },
});
