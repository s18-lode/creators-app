import { DECLINE_MESSAGE_MAX } from "@/lib/constants";
import { db } from "@/server/db";
import { fail, ok, readJson, requireUser, simulateLatency } from "@/server/http";
import type { DeclinePayload } from "@/types/domain";

type Context = { params: Promise<{ id: string }> };

const REASONS: DeclinePayload["reason"][] = [
  "not_available",
  "not_offered",
  "fully_booked",
  "other",
];

export async function POST(request: Request, { params }: Context) {
  await simulateLatency(800);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { id } = await params;
  const body = await readJson<DeclinePayload>(request);
  if (!body.reason || !REASONS.includes(body.reason))
    return fail(400, "reason_required", "Pick a reason.");
  if ((body.message?.length ?? 0) > DECLINE_MESSAGE_MAX) {
    return fail(400, "message_too_long", "Keep the message under 300 characters.", "message");
  }

  const callRequest = db.requests.find((r) => r.id === id);
  if (!callRequest) return fail(404, "not_found", "This request no longer exists.");
  if (callRequest.status !== "pending")
    return fail(409, "already_answered", "This request was already answered.");

  callRequest.status = "declined";
  callRequest.declineReason = body.reason;
  return ok({ name: callRequest.requester.name, refundedInr: callRequest.priceInr });
}
