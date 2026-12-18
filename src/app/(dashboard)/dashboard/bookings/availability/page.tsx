import { Suspense } from "react";
import type { Metadata } from "next";

import { AvailabilityPage } from "@/features/availability/components/availability-page";

export const metadata: Metadata = { title: "Availability & pricing" };

export default function Page() {
  // AvailabilityPage reads ?tab= with useSearchParams, which needs a Suspense boundary.
  return (
    <Suspense>
      <AvailabilityPage />
    </Suspense>
  );
}
