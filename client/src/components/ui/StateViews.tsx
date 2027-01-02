import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { colors, spacing } from "@/theme";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message }: LoadingStateProps) {
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.accent} />
      {message ? (
        <AppText variant="caption" color="textSecondary" style={styles.message}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View style={styles.center}>
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <AppText variant="h3" style={styles.title}>
        {title}
      </AppText>
      {description ? (
        <AppText variant="body" color="textSecondary" style={styles.description}>
          {description}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          fullWidth={false}
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

interface ErrorStateProps {
  icon?: React.ReactNode;
  title: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export function ErrorState({
  icon,
  title,
  message,
  retryLabel = "Try again",
  onRetry,
  secondaryLabel,
  onSecondaryAction,
}: ErrorStateProps) {
  return (
    <View style={styles.center} accessibilityRole="alert">
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <AppText variant="h3" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="body" color="textSecondary" style={styles.description}>
        {message}
      </AppText>
      {onRetry ? (
        <Button
          label={retryLabel}
          onPress={onRetry}
          fullWidth={false}
          style={styles.action}
        />
      ) : null}
      {secondaryLabel && onSecondaryAction ? (
        <Button
          label={secondaryLabel}
          onPress={onSecondaryAction}
          variant="ghost"
          fullWidth={false}
          style={styles.secondaryAction}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xxxl,
    paddingVertical: spacing.xxxl,
  },
  iconWrap: {
    marginBottom: spacing.lg,
  },
  title: {
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  message: {
    marginTop: spacing.md,
    textAlign: "center",
  },
  description: {
    textAlign: "center",
  },
  action: {
    marginTop: spacing.xl,
    minWidth: 160,
  },
  secondaryAction: {
    marginTop: spacing.sm,
  },
});
