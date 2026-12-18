"use client";

import { useEffect, useState } from "react";
import { PhoneIcon, VideoCameraIcon } from "@phosphor-icons/react";

import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { CallType, Pricing } from "@/types/domain";

import { usePricing, useSavePricing } from "../api";

// The Pricing tab is named in the designs but never drawn, so this reuses the
// Availability cards' styling: one card per call type, a price per call length.

const CALL_TYPES: CallType[] = ["video", "voice"];
const MAX_PRICE = 500_000;

/** Prices are edited as strings so a field can be empty while the creator types. */
type PricingDraft = Record<CallType, { enabled: boolean; prices: string[] }>;

const toDraft = (pricing: Pricing): PricingDraft => ({
  video: {
    enabled: pricing.video.enabled,
    prices: pricing.video.options.map((o) => String(o.priceInr)),
  },
  voice: {
    enabled: pricing.voice.enabled,
    prices: pricing.voice.options.map((o) => String(o.priceInr)),
  },
});

function priceError(value: string) {
  if (!value) return "Enter a price";
  if (Number(value) < 1) return "Must be at least ₹1";
  if (Number(value) > MAX_PRICE) return "Max ₹5,00,000";
  return null;
}

/** Owns the pricing draft. Lives in a hook so the page can save it and guard unsaved changes. */
export function usePricingDraft() {
  const query = usePricing();
  const mutation = useSavePricing();
  const saved = query.data;
  const [draft, setDraft] = useState<PricingDraft | null>(null);

  useEffect(() => {
    if (saved) setDraft(toDraft(saved));
  }, [saved]);

  const isDirty = Boolean(
    saved && draft && JSON.stringify(toDraft(saved)) !== JSON.stringify(draft),
  );

  let problem: string | null = null;
  if (draft && !draft.video.enabled && !draft.voice.enabled)
    problem = "Turn on at least one call type.";
  else if (
    draft &&
    CALL_TYPES.some((type) => draft[type].enabled && draft[type].prices.some(priceError))
  )
    problem = "Fix the highlighted prices.";

  async function save() {
    if (!saved || !draft || problem) return false;
    const toOptions = (type: CallType) =>
      saved[type].options.map((option, i) => ({
        ...option,
        priceInr: Number(draft[type].prices[i]),
      }));
    await mutation.mutateAsync({
      video: { enabled: draft.video.enabled, options: toOptions("video") },
      voice: { enabled: draft.voice.enabled, options: toOptions("voice") },
    });
    return true;
  }

  return {
    query,
    saved,
    draft,
    setDraft,
    isDirty,
    problem,
    save,
    saving: mutation.isPending,
    discard: () => saved && setDraft(toDraft(saved)),
  };
}

export type PricingDraftState = ReturnType<typeof usePricingDraft>;

const COPY: Record<CallType, { title: string; description: string; icon: typeof PhoneIcon }> = {
  video: {
    title: "Video calls",
    description: "Face-to-face calls in the browser.",
    icon: VideoCameraIcon,
  },
  voice: {
    title: "Voice calls",
    description: "Audio only — good for quick Q&As.",
    icon: PhoneIcon,
  },
};

export function PricingPanel({ state }: { state: PricingDraftState }) {
  const { saved, draft, setDraft, problem } = state;

  if (!saved || !draft) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Skeleton className="h-60 rounded-card" />
        <Skeleton className="h-60 rounded-card" />
      </div>
    );
  }

  function update(type: CallType, change: Partial<PricingDraft[CallType]>) {
    setDraft((current) => current && { ...current, [type]: { ...current[type], ...change } });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-6 md:grid-cols-2">
        {CALL_TYPES.map((type) => {
          const { title, description, icon: Icon } = COPY[type];
          const { enabled, prices } = draft[type];

          return (
            <section
              key={type}
              className="flex flex-col gap-[18px] rounded-card border border-line p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                    <Icon className="size-4" aria-hidden /> {title}
                  </h2>
                  <p className="text-sm text-muted">{description}</p>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium text-ink-soft">
                  <Checkbox
                    checked={enabled}
                    onCheckedChange={(checked) => update(type, { enabled: checked === true })}
                  />
                  Offer
                </label>
              </div>

              <ul className="flex flex-col">
                {saved[type].options.map((option, i) => {
                  const id = `price-${type}-${option.durationMin}`;
                  const error = enabled ? priceError(prices[i] ?? "") : null;
                  return (
                    <li
                      key={option.durationMin}
                      className="flex flex-col gap-1 border-b border-divider py-3 last:border-0"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <label htmlFor={id} className="text-base font-medium text-ink">
                          {option.durationMin} min
                        </label>
                        <div className="relative w-[132px]">
                          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted">
                            ₹
                          </span>
                          <Input
                            id={id}
                            inputMode="numeric"
                            className="pl-7 text-right"
                            disabled={!enabled}
                            invalid={Boolean(error)}
                            value={prices[i] ?? ""}
                            onChange={(event) =>
                              update(type, {
                                prices: prices.map((p, j) =>
                                  j === i ? event.target.value.replace(/\D/g, "").slice(0, 6) : p,
                                ),
                              })
                            }
                          />
                        </div>
                      </div>
                      {error && <FieldError className="justify-end">{error}</FieldError>}
                    </li>
                  );
                })}
              </ul>

              <p className="text-xs leading-[17px] text-muted">
                Fans pay when they request. You&apos;re paid after the call, and declined requests
                are refunded automatically.
              </p>
            </section>
          );
        })}
      </div>
      {problem && <FieldError>{problem}</FieldError>}
    </div>
  );
}
