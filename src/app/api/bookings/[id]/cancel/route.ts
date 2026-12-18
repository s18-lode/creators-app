import { db } from "@/server/db";
import { fail, ok, requireUser, simulateLatency } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  await simulateLatency(700);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { id } = await params;
  const booking = db.bookings.find((b) => b.id === id);
  if (!booking) return fail(404, "not_found", "This call no longer exists.");
  if (booking.status !== "upcoming")
    return fail(409, "not_upcoming", "Only upcoming calls can be cancelled.");
  if (Date.parse(booking.startAt) <= Date.now())
    return fail(409, "already_started", "This call has already started.");

  booking.status = "cancelled";
  return ok({ name: booking.requester.name, refundedInr: booking.priceInr });
}
