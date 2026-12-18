import { db } from "@/server/db";
import { fail, ok, readJson, requireUser, simulateLatency } from "@/server/http";
import { defaultPricing } from "@/server/seed";
import type { Pricing } from "@/types/domain";

const MAX_PRICE = 500_000;

export async function GET() {
  await simulateLatency(300);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  return ok({ pricing: db.pricing.get(user.id) ?? defaultPricing() });
}

export async function PUT(request: Request) {
  await simulateLatency(900);
  const { user, unauthorized } = await requireUser();
  if (!user) return unauthorized;

  const { pricing } = await readJson<{ pricing: Pricing }>(request);
  if (!pricing?.video || !pricing?.voice) return fail(400, "bad_request", "Pricing is missing.");

  const prices = [...pricing.video.options, ...pricing.voice.options].map(
    (option) => option.priceInr,
  );
  if (prices.some((price) => !Number.isInteger(price) || price < 0 || price > MAX_PRICE)) {
    return fail(422, "invalid_price", "Prices must be whole rupees between ₹0 and ₹5,00,000.");
  }
  if (!pricing.video.enabled && !pricing.voice.enabled) {
    return fail(422, "no_call_types", "Turn on at least one call type.");
  }

  db.pricing.set(user.id, pricing);
  return ok({ pricing });
}
