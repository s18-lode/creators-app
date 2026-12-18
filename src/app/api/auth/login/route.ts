import { findUserBy, toPublicUser } from "@/server/db";
import { fail, ok, readJson, simulateLatency, withSession } from "@/server/http";

export async function POST(request: Request) {
  await simulateLatency(700);
  const { email, password } = await readJson<{ email: string; password: string }>(request);
  if (!email || !password) return fail(400, "bad_request", "Email and password are required.");

  const user = findUserBy((u) => u.email === email.trim().toLowerCase());
  if (!user) return fail(404, "not_found", "We couldn't find an account with that email.");
  if (user.password !== password) {
    return fail(
      401,
      "incorrect_password",
      "Incorrect password. Try again or reset it.",
      "password",
    );
  }

  return withSession(ok({ user: toPublicUser(user) }), user.id);
}
