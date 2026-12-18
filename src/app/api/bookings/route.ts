import { db } from "@/server/db";
import { competingRequests, expireStaleRequests, getStats, listBookings } from "@/server/bookings";
import { ok, requireUser, simulateLatency } from "@/server/http";

export async function GET() {
  await simulateLatency(500);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  expireStaleRequests();
  const requests = db.requests
    .filter((request) => request.status === "pending")
    .sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt))
    .map((request) => ({ ...request, competing: competingRequests(request).length }));

  return ok({
    setupComplete: user.bookingsSetup,
    bookingLink: `creator.link/${user.username ?? "you"}`,
    stats: getStats(),
    requests,
    ...listBookings(),
  });
}
