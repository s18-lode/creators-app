import { createUser, findUserBy, toPublicUser } from "@/server/db";
import { fail, ok, readJson, simulateLatency, withSession } from "@/server/http";
import { emailSchema, newPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  await simulateLatency(800);
  const body = await readJson<{ email: string; password: string }>(request);

  const email = emailSchema.safeParse(body.email ?? "");
  if (!email.success) return fail(400, "invalid_email", email.error.issues[0]!.message, "email");

  const password = newPasswordSchema.safeParse(body.password ?? "");
  if (!password.success)
    return fail(400, "weak_password", password.error.issues[0]!.message, "password");

  const normalizedEmail = email.data.toLowerCase();
  if (findUserBy((user) => user.email === normalizedEmail)) {
    return fail(
      409,
      "email_taken",
      "An account with this email already exists. Log in instead.",
      "email",
    );
  }

  const user = createUser({ email: normalizedEmail, password: password.data });
  return withSession(ok({ user: toPublicUser(user) }, { status: 201 }), user.id);
}
