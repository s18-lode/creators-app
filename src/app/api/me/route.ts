import { toPublicUser } from "@/server/db";
import { ok, requireUser } from "@/server/http";

export async function GET() {
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;
  return ok({ user: toPublicUser(user) });
}
