import { db } from "@/server/db";
import { ok, requireUser, simulateLatency } from "@/server/http";

// Cancels everything that hasn't started yet. Calls in progress are left alone.
export async function POST() {
  await simulateLatency(900);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const now = Date.now();
  const cancelled = db.bookings.filter(
    (b) => b.status === "upcoming" && Date.parse(b.startAt) > now,
  );
  cancelled.forEach((b) => (b.status = "cancelled"));

  return ok({
    cancelled: cancelled.length,
    refundedInr: cancelled.reduce((sum, b) => sum + b.priceInr, 0),
  });
}
