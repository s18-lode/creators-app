import { sortRanges, validateAvailability } from "@/lib/availability";
import { db } from "@/server/db";
import { fail, ok, readJson, requireUser, simulateLatency } from "@/server/http";
import { defaultAvailability } from "@/server/seed";
import { WEEKDAYS, type Availability } from "@/types/domain";

export async function GET() {
  await simulateLatency(400);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  return ok({ availability: db.availability.get(user.id) ?? defaultAvailability() });
}

export async function PUT(request: Request) {
  await simulateLatency(1100); // long enough to see the "Saving…" state
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { availability } = await readJson<{ availability: Availability }>(request);
  if (!availability?.weekly || !Array.isArray(availability.unavailable) || !availability.rules) {
    return fail(400, "bad_request", "Availability is missing or malformed.");
  }

  const problem = validateAvailability(availability);
  if (problem) return fail(422, "invalid_availability", problem);

  for (const day of WEEKDAYS) {
    availability.weekly[day].ranges = sortRanges(availability.weekly[day].ranges);
  }
  db.availability.set(user.id, availability);
  user.bookingsSetup = true;

  return ok({ availability });
}
