import { db, moveNextCall, resetCallData } from "@/server/db";
import { fail, ok, readJson, requireUser } from "@/server/http";

// Reviewer shortcuts for time-based states (see the "Demo" button in the dashboard).
// Off in production unless NEXT_PUBLIC_DEMO_TOOLS=true.
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_DEMO_TOOLS !== "true") {
    return fail(404, "not_found", "Not found");
  }

  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const body = await readJson<{ action: string; minutes: number }>(request);

  switch (body.action) {
    case "reset":
      resetCallData();
      user.bookingsSetup = true; // undoes "show-intro" too
      break;
    case "move-next-call":
      if (typeof body.minutes !== "number") return fail(400, "bad_request", "minutes is required");
      moveNextCall(body.minutes);
      break;
    case "show-intro":
      user.bookingsSetup = false;
      db.availability.delete(user.id);
      break;
    default:
      return fail(400, "bad_request", "Unknown action");
  }

  return ok({ ok: true });
}
