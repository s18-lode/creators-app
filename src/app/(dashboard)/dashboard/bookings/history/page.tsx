import type { Metadata } from "next";

import { PastCallsPage } from "@/features/bookings/components/past-calls-page";

export const metadata: Metadata = { title: "Past calls" };

export default function Page() {
  return <PastCallsPage />;
}
