import type { Metadata } from "next";

import { CallLobby } from "@/features/bookings/components/call-lobby";

export const metadata: Metadata = { title: "Call lobby" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CallLobby bookingId={id} />;
}
