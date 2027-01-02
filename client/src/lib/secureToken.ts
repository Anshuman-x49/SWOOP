import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const SESSION_TOKEN_KEY = "swoop.session_token";

// Web has no encrypted SecureStore; keep tokens in memory only rather than localStorage.
let memoryToken: string | null = null;

export async function getStoredSessionToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return memoryToken;
  }
  return SecureStore.getItemAsync(SESSION_TOKEN_KEY);
}

export async function setStoredSessionToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    memoryToken = token;
    return;
  }
  await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
}

export async function clearStoredSessionToken(): Promise<void> {
  if (Platform.OS === "web") {
    memoryToken = null;
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
}
