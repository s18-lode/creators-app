import { db } from "@/server/db";
import { expireStaleRequests } from "@/server/bookings";
import { fail, ok, requireUser, simulateLatency } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

// Backs the "Undo" action on the decline toast.
export async function POST(_request: Request, { params }: Context) {
  await simulateLatency(400);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { id } = await params;
  const callRequest = db.requests.find((r) => r.id === id);
  if (
    !callRequest ||
    callRequest.status !== "declined" ||
    callRequest.declineReason === "slot_taken"
  ) {
    return fail(409, "cannot_undo", "This decline can't be undone any more.");
  }

  callRequest.status = "pending";
  callRequest.declineReason = undefined;
  expireStaleRequests(); // it may have run out of time in the meantime

  return ok({ status: callRequest.status });
}
