import { emailSchema } from "@/lib/validation";
import { fail, ok, readJson, simulateLatency } from "@/server/http";

// Always succeeds, so the response never reveals whether an email has an account.
export async function POST(request: Request) {
  await simulateLatency(700);
  const body = await readJson<{ email: string }>(request);

  const parsed = emailSchema.safeParse(body.email ?? "");
  if (!parsed.success) return fail(400, "invalid_email", parsed.error.issues[0]!.message, "email");

  return ok({ sent: true });
}
