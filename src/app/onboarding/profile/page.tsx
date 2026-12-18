import type { Metadata } from "next";

import { AuthLayout } from "@/features/auth/components/auth-layout";
import { ProfileCard } from "@/features/onboarding/components/profile-card";

export const metadata: Metadata = { title: "Complete your profile" };

export default function ProfilePage() {
  return (
    <AuthLayout dim="soft">
      <ProfileCard />
    </AuthLayout>
  );
}
