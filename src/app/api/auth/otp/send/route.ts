import { OTP_RESEND_SECONDS } from "@/lib/constants";
import { phoneSchema } from "@/lib/validation";
import { fail, ok, readJson, simulateLatency } from "@/server/http";

// No SMS provider in the mock: the code is always 123456.
export async function POST(request: Request) {
  await simulateLatency(600);
  const body = await readJson<{ phone: string }>(request);

  const parsed = phoneSchema.safeParse(body.phone ?? "");
  if (!parsed.success) return fail(400, "invalid_phone", parsed.error.issues[0]!.message, "phone");

  return ok({ phone: `+91${parsed.data}`, resendInSeconds: OTP_RESEND_SECONDS });
}
