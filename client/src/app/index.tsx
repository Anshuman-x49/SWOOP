import React from "react";
import { Redirect } from "expo-router";
import {
  selectAuthStatus,
  selectIsFullyAuthenticated,
  selectNeedsProfileSetup,
} from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";

export default function IndexRoute() {
  const status = useAppSelector(selectAuthStatus);
  const needsProfile = useAppSelector(selectNeedsProfileSetup);
  const isFullyAuthenticated = useAppSelector(selectIsFullyAuthenticated);

  if (isFullyAuthenticated) {
    return <Redirect href="/(protected)/index" />;
  }
  if (needsProfile) {
    return <Redirect href="/(onboarding)/profile-setup" />;
  }
  if (status === "unauthenticated") {
    return <Redirect href="/(auth)/login" />;
  }
  return null;
}
