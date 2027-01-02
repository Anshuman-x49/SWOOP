import { api, assertApiConfigured, normalizeApiError } from "@/lib/api";

export const userService = {
  async updateDisplayName(name: string): Promise<void> {
    assertApiConfigured();
    try {
      await api.post("/api/auth/update-user", { name });
    } catch (error) {
      throw normalizeApiError(error, "Couldn't update your profile.");
    }
  },

  /**
   * Placeholder isolating future avatar uploads.
   * Local device URIs must not be saved as permanent server profile image URLs.
   */
  async uploadAvatar(_localUri: string): Promise<string | null> {
    return null;
  },
};
