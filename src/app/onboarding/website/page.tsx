import type { Metadata } from "next";

import { WebsiteSetup } from "@/features/onboarding/components/website-setup";

export const metadata: Metadata = { title: "Your website" };

export default function WebsitePage() {
  return <WebsiteSetup />;
}
