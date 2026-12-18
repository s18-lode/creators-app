import { createUser, findUserBy, toPublicUser } from "@/server/db";
import { fail, ok, readJson, simulateLatency, withSession } from "@/server/http";
import { otpSchema, phoneSchema } from "@/lib/validation";

const MOCK_CODE = "123456";

export async function POST(request: Request) {
  await simulateLatency(700);
  const body = await readJson<{ phone: string; code: string }>(request);

  const phone = phoneSchema.safeParse((body.phone ?? "").replace(/^\+91/, ""));
  if (!phone.success)
    return fail(400, "invalid_phone", "Please enter a valid mobile number.", "phone");

  const code = otpSchema.safeParse(body.code ?? "");
  if (!code.success || code.data !== MOCK_CODE) {
    return fail(401, "incorrect_code", "That code didn't match. Check it and try again.", "code");
  }

  const fullNumber = `+91${phone.data}`;
  const user = findUserBy((u) => u.phone === fullNumber) ?? createUser({ phone: fullNumber });
  return withSession(ok({ user: toPublicUser(user) }), user.id);
}
