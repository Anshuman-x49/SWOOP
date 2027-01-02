import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { WifiOff } from "lucide-react-native";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/plus-jakarta-sans";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import {
  initializeApiClient,
  performLocalSessionReset,
  store,
} from "@/store";
import {
  restoreSession,
  selectAuthState,
  selectIsFullyAuthenticated,
  selectNeedsProfileSetup,
} from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { colors } from "@/theme";

SplashScreen.preventAutoHideAsync().catch(() => undefined);
initializeApiClient();

function RootNavigator() {
  const dispatch = useAppDispatch();
  const { status, isInitialized, restoreError } = useAppSelector(selectAuthState);
  const needsProfile = useAppSelector(selectNeedsProfileSetup);
  const isFullyAuthenticated = useAppSelector(selectIsFullyAuthenticated);

  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  useEffect(() => {
    void dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    if (fontsReady && isInitialized) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsReady, isInitialized]);

  if (!fontsReady || !isInitialized) {
    return (
      <View style={styles.container}>
        <LoadingState />
      </View>
    );
  }

  if (status === "offline") {
    return (
      <View style={styles.container}>
        <ErrorState
          icon={<WifiOff size={36} color={colors.textSecondary} strokeWidth={1.75} />}
          title="Connection unavailable"
          message={
            restoreError?.message ??
            "We couldn't verify your session right now. Check your connection and try again."
          }
          retryLabel="Retry"
          onRetry={() => {
            void dispatch(restoreSession());
          }}
          secondaryLabel="Use another email"
          onSecondaryAction={() => {
            void performLocalSessionReset();
          }}
        />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Protected
        guard={status === "unauthenticated"}
        redirectTo={needsProfile ? "/(onboarding)/profile-setup" : "/(protected)/index"}
      >
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected
        guard={needsProfile}
        redirectTo={isFullyAuthenticated ? "/(protected)/index" : "/(auth)/login"}
      >
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>
      <Stack.Protected
        guard={isFullyAuthenticated}
        redirectTo={needsProfile ? "/(onboarding)/profile-setup" : "/(auth)/login"}
      >
        <Stack.Screen name="(protected)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
