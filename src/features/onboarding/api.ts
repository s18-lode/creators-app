import { api } from "@/lib/api-client";
import type { ProfileInput } from "@/lib/validation";
import type { ThemeColor, ThemeFont, User } from "@/types/domain";

export const onboardingApi = {
  uploadAvatar: (dataUrl: string) =>
    api<{ url: string }>("/api/avatar", { method: "POST", body: { dataUrl } }),
  checkUsername: (username: string) =>
    api<{ available: boolean; suggestions: string[] }>(
      `/api/username?u=${encodeURIComponent(username)}`,
    ),
  saveProfile: (profile: ProfileInput & { avatarUrl: string }) =>
    api<{ user: User }>("/api/profile", { method: "PUT", body: profile }),
  saveTheme: (color: ThemeColor, font: ThemeFont) =>
    api<{ user: User }>("/api/website", { method: "PUT", body: { color, font } }),
};
