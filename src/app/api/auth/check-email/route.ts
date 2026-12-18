import { findUserBy } from "@/server/db";
import { fail, ok, readJson, simulateLatency } from "@/server/http";
import { emailSchema } from "@/lib/validation";

export async function POST(request: Request) {
  await simulateLatency(500);
  const body = await readJson<{ email: string }>(request);

  const parsed = emailSchema.safeParse(body.email ?? "");
  if (!parsed.success) return fail(400, "invalid_email", parsed.error.issues[0]!.message, "email");

  const email = parsed.data.toLowerCase();
  return ok({ exists: Boolean(findUserBy((user) => user.email === email)) });
}
