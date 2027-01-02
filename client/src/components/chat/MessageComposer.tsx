import React from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Plus, Send } from "lucide-react-native";
import { IconButton } from "@/components/ui/IconButton";
import { colors, radii, sizes, spacing, typography } from "@/theme";

interface MessageComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onAttachPress: () => void;
}

export function MessageComposer({
  value,
  onChangeText,
  onSend,
  onAttachPress,
}: MessageComposerProps) {
  const canSend = value.trim().length > 0;

  return (
    <View style={styles.container}>
      <IconButton
        accessibilityLabel="Add attachment"
        onPress={onAttachPress}
        size={40}
        icon={<Plus size={22} color={colors.textPrimary} strokeWidth={2} />}
      />

      <View style={styles.inputContainer}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Message"
          placeholderTextColor={colors.textSecondary}
          multiline
          maxLength={4000}
          accessibilityLabel="Message input"
          style={styles.input}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send message"
        accessibilityState={{ disabled: !canSend }}
        disabled={!canSend}
        onPress={onSend}
        style={({ pressed }) => [
          styles.sendButton,
          !canSend && styles.sendButtonDisabled,
          pressed && canSend && styles.sendButtonPressed,
        ]}
      >
        <Send size={18} color={colors.textOnAccent} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.background,
    borderTopWidth: sizes.borderWidth,
    borderTopColor: colors.border,
  },
  inputContainer: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    borderRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    justifyContent: "center",
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    maxHeight: 100,
    paddingTop: 0,
    paddingBottom: 0,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  sendButtonPressed: {
    backgroundColor: colors.accentPressed,
  },
  sendButtonDisabled: {
    backgroundColor: colors.accentDisabled,
  },
});
