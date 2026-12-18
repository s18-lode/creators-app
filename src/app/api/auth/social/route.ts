import { createUser, findUserBy, toPublicUser } from "@/server/db";
import { fail, ok, readJson, simulateLatency, withSession } from "@/server/http";

// TODO: swap for real OAuth (Auth.js or the provider SDKs). For now each
// provider signs into its own demo account.
export async function POST(request: Request) {
  await simulateLatency(800);
  const { provider } = await readJson<{ provider: string }>(request);
  if (provider !== "google" && provider !== "apple") {
    return fail(400, "bad_provider", "Unknown sign-in provider.");
  }

  const email = `demo.${provider}@example.com`;
  const user = findUserBy((u) => u.email === email) ?? createUser({ email });
  return withSession(ok({ user: toPublicUser(user) }), user.id);
}
