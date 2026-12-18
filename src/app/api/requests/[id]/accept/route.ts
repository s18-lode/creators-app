import { db } from "@/server/db";
import { acceptRequest, expireStaleRequests } from "@/server/bookings";
import { fail, ok, requireUser, simulateLatency } from "@/server/http";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  await simulateLatency(700);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { id } = await params;
  expireStaleRequests();

  const callRequest = db.requests.find((r) => r.id === id);
  if (!callRequest) return fail(404, "not_found", "This request no longer exists.");
  if (callRequest.status === "expired")
    return fail(409, "expired", "This request expired before you answered.");
  if (callRequest.status !== "pending")
    return fail(409, "already_answered", "This request was already answered.");

  const { booking, autoDeclined } = acceptRequest(callRequest);
  return ok({ booking, autoDeclined: autoDeclined.map((r) => r.requester.name) });
}
