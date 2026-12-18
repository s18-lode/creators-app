import { usernameSchema } from "@/lib/validation";
import { findUserBy } from "@/server/db";
import { fail, getSessionUser, ok, simulateLatency } from "@/server/http";

const RESERVED = new Set(["admin", "creators", "support", "help", "login", "settings", "aanya"]);

export async function GET(request: Request) {
  await simulateLatency(350);
  const parsed = usernameSchema.safeParse(new URL(request.url).searchParams.get("u") ?? "");
  if (!parsed.success)
    return fail(400, "invalid_username", parsed.error.issues[0]!.message, "username");

  const me = await getSessionUser();
  const isTaken = (name: string) =>
    RESERVED.has(name) || Boolean(findUserBy((u) => u.username === name && u.id !== me?.id));

  const username = parsed.data;
  if (!isTaken(username)) return ok({ available: true, suggestions: [] });

  const lastName = me?.lastName?.toLowerCase().replace(/[^a-z]/g, "");
  const candidates = [
    lastName ? `${username}.${lastName}` : `${username}.official`,
    `${username}_${lastName?.[0] ?? "x"}`,
    `its${username}`,
    `${username}.creates`,
  ];
  const suggestions = candidates
    .filter((name) => usernameSchema.safeParse(name).success && !isTaken(name))
    .slice(0, 3);

  return ok({ available: false, suggestions });
}
