import type { Metadata } from "next";

import { BookingsPage } from "@/features/bookings/components/bookings-page";

export const metadata: Metadata = { title: "Bookings" };

export default function Page() {
  return <BookingsPage />;
}
