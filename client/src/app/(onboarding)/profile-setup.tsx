import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import { Camera } from "lucide-react-native";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { AppText } from "@/components/ui/AppText";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { TextInputField } from "@/components/ui/TextInputField";
import {
  profileFormSchema,
  type ProfileFormParsed,
  type ProfileFormValues,
} from "@/lib/validation";
import { performSignOut } from "@/store";
import {
  clearAuthError,
  selectAuthState,
  updateProfile,
} from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { colors, radii, sizes, spacing } from "@/theme";

export default function ProfileSetupScreen() {
  const dispatch = useAppDispatch();
  const { user, updatingProfile, error } = useAppSelector(selectAuthState);
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues, unknown, ProfileFormParsed>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user?.name?.trim() ?? "" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const displayName = useWatch({ control, name: "name" });

  const handlePickAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Photos access needed",
        "Allow photo library access in your device settings to choose a profile picture.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      // Kept strictly for local preview; server image uploads are not configured yet.
      setLocalAvatarUri(result.assets[0].uri);
    }
  };

  const handleBack = () => {
    Alert.alert(
      "Use a different email?",
      "Sign out to return to the login screen.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: () => {
            void performSignOut().then((res) => {
              if (!res.ok) {
                Alert.alert("Couldn't sign out", res.message);
              }
            });
          },
        },
      ],
    );
  };

  const onSubmit = async (values: ProfileFormParsed) => {
    if (updatingProfile) return;
    await dispatch(updateProfile({ name: values.name }));
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding padded>
      <View style={styles.content}>
        <AuthHeader
          onBack={handleBack}
          backAccessibilityLabel="Sign out and return to login"
        />

        <View style={styles.headingSection}>
          <AppText variant="h1">Set up your profile</AppText>
        </View>

        <View style={styles.avatarSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              localAvatarUri
                ? "Change profile picture preview"
                : "Choose profile picture"
            }
            onPress={handlePickAvatar}
            style={({ pressed }) => [
              styles.avatarPicker,
              pressed && styles.avatarPressed,
            ]}
          >
            <Avatar
              name={displayName || user?.email || "?"}
              uri={localAvatarUri ?? user?.image ?? null}
              size={sizes.avatarXl}
            />
            <View style={styles.cameraBadge}>
              <Camera size={20} color={colors.textPrimary} strokeWidth={1.9} />
            </View>
          </Pressable>

          {localAvatarUri ? (
            <AppText
              variant="micro"
              color="textSecondary"
              style={styles.avatarNote}
            >
              Local preview only. Photo upload isn’t enabled on the server yet.
            </AppText>
          ) : null}
        </View>

        <View style={styles.formSection}>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInputField
                label="Display name"
                value={value}
                onChangeText={(text) => {
                  if (error) dispatch(clearAuthError());
                  onChange(text);
                }}
                onBlur={onBlur}
                placeholder="Your name"
                autoCapitalize="words"
                autoCorrect={false}
                maxLength={50}
                returnKeyType="done"
                editable={!updatingProfile}
                onSubmitEditing={() => {
                  void handleSubmit(onSubmit)();
                }}
                error={errors.name?.message}
                accessibilityLabel="Display name"
              />
            )}
          />

          {error ? (
            <View style={styles.errorWrap}>
              <ErrorBanner message={error.message} />
            </View>
          ) : null}
        </View>

        <View style={styles.spacer} />

        <View style={styles.footer}>
          <Button
            label="Start chatting"
            loading={updatingProfile}
            onPress={() => {
              void handleSubmit(onSubmit)();
            }}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: spacing.xxl,
  },
  headingSection: {
    marginTop: spacing.xl,
    marginBottom: spacing.xxxl,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: spacing.xxxl + spacing.sm,
  },
  avatarPicker: {
    position: "relative",
  },
  avatarPressed: {
    opacity: 0.85,
  },
  cameraBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 40,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: sizes.borderWidth,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarNote: {
    marginTop: spacing.md,
    textAlign: "center",
    maxWidth: 260,
  },
  formSection: {
    width: "100%",
  },
  errorWrap: {
    marginTop: spacing.md,
  },
  spacer: {
    flex: 1,
    minHeight: spacing.xxxl,
  },
  footer: {
    paddingTop: spacing.lg,
  },
});
