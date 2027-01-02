import React from "react";
import { StyleSheet, View } from "react-native";
import { AlertCircle, Check, CheckCheck, Clock } from "lucide-react-native";
import { AppText } from "@/components/ui/AppText";
import { formatMessageTime } from "@/lib/format";
import { colors, radii, sizes, spacing } from "@/theme";
import type { Message, MessageStatus } from "@/types/chat";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function StatusIcon({ status }: { status: MessageStatus }) {
  switch (status) {
    case "local":
    case "sending":
      return <Clock size={12} color={colors.textSecondary} strokeWidth={2} />;
    case "sent":
      return <Check size={14} color={colors.textSecondary} strokeWidth={2} />;
    case "delivered":
      return <CheckCheck size={14} color={colors.textSecondary} strokeWidth={2} />;
    case "read":
      return <CheckCheck size={14} color={colors.accent} strokeWidth={2} />;
    case "failed":
      return <AlertCircle size={13} color={colors.error} strokeWidth={2} />;
  }
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const timeLabel = formatMessageTime(message.createdAt);
  const isLocal = isOwn && message.status === "local";

  return (
    <View style={[styles.wrapper, isOwn ? styles.ownAlign : styles.peerAlign]}>
      <View
        style={[
          styles.bubble,
          isOwn ? styles.sentBubble : styles.receivedBubble,
        ]}
      >
        <AppText variant="body" color="textPrimary">
          {message.body}
        </AppText>
      </View>

      <View style={[styles.metaRow, isOwn ? styles.metaOwn : styles.metaPeer]}>
        <AppText variant="micro" color="textSecondary">
          {isLocal ? `${timeLabel} · Local` : timeLabel}
        </AppText>
        {isOwn ? <StatusIcon status={message.status} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: spacing.xs + 1,
    paddingHorizontal: spacing.lg,
  },
  ownAlign: {
    alignItems: "flex-end",
  },
  peerAlign: {
    alignItems: "flex-start",
  },
  bubble: {
    maxWidth: "80%",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.xl,
  },
  sentBubble: {
    backgroundColor: colors.sentBubble,
    borderBottomRightRadius: radii.xs,
  },
  receivedBubble: {
    backgroundColor: colors.receivedBubble,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderBottomLeftRadius: radii.xs,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.xxs,
  },
  metaOwn: {
    justifyContent: "flex-end",
  },
  metaPeer: {
    justifyContent: "flex-start",
  },
});
