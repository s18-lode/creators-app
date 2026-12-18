import type { Metadata } from "next";

import { HomePage } from "@/features/dashboard/components/home-page";

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <HomePage />;
}
