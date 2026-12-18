import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { AuthLayout } from "@/features/auth/components/auth-layout";

export const metadata: Metadata = { title: "Sign in or sign up" };

export default function AuthPage() {
  return (
    <AuthLayout>
      {/* AuthCard reads ?next= via useSearchParams, which needs a Suspense boundary */}
      <Suspense>
        <AuthCard />
      </Suspense>
    </AuthLayout>
  );
}
