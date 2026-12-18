import { api } from "@/lib/api-client";
import type { User } from "@/types/domain";

type UserResponse = { user: User };

export const authApi = {
  checkEmail: (email: string) =>
    api<{ exists: boolean }>("/api/auth/check-email", { method: "POST", body: { email } }),
  login: (email: string, password: string) =>
    api<UserResponse>("/api/auth/login", { method: "POST", body: { email, password } }),
  signup: (email: string, password: string) =>
    api<UserResponse>("/api/auth/signup", { method: "POST", body: { email, password } }),
  sendCode: (phone: string) =>
    api<{ phone: string; resendInSeconds: number }>("/api/auth/otp/send", {
      method: "POST",
      body: { phone },
    }),
  verifyCode: (phone: string, code: string) =>
    api<UserResponse>("/api/auth/otp/verify", { method: "POST", body: { phone, code } }),
  requestPasswordReset: (email: string) =>
    api<{ sent: boolean }>("/api/auth/forgot", { method: "POST", body: { email } }),
  socialSignIn: (provider: "google" | "apple") =>
    api<UserResponse>("/api/auth/social", { method: "POST", body: { provider } }),
  logout: () => api<{ ok: boolean }>("/api/auth/logout", { method: "POST" }),
};

/** New accounts finish their profile first; everyone else goes back where they came from. */
export function getPostAuthRoute(user: User, next?: string | null) {
  if (!user.profileComplete) return "/onboarding/profile";
  const isSafeInternalPath = next?.startsWith("/") && !next.startsWith("//");
  return isSafeInternalPath ? next! : "/dashboard";
}
