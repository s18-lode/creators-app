import { profileSchema } from "@/lib/validation";
import { findUserBy, toPublicUser } from "@/server/db";
import { fail, ok, readJson, requireUser, simulateLatency } from "@/server/http";

export async function PUT(request: Request) {
  await simulateLatency(800);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const body = await readJson<Record<string, unknown>>(request);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return fail(400, "invalid_profile", issue.message, String(issue.path[0]));
  }

  const avatarUrl = typeof body.avatarUrl === "string" ? body.avatarUrl : "";
  if (!avatarUrl.startsWith("data:image/")) {
    return fail(400, "avatar_required", "A profile photo is required.", "avatar");
  }

  const { username } = parsed.data;
  if (findUserBy((u) => u.username === username && u.id !== user.id)) {
    return fail(409, "username_taken", "This username is already taken.", "username");
  }

  Object.assign(user, parsed.data, { avatarUrl, profileComplete: true });
  return ok({ user: toPublicUser(user) });
}
