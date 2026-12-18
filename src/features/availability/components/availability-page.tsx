"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftIcon,
  CalendarIcon,
  CurrencyCircleDollarIcon,
  GlobeIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";

import { GuardedLink } from "@/components/guarded-link";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingLinkPill } from "@/features/bookings/components/booking-link-pill";
import { ErrorState } from "@/features/bookings/components/states";
import { useBookings } from "@/features/bookings/queries";
import { PageContainer, PageHeader } from "@/features/dashboard/components/page-header";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { getErrorMessage } from "@/lib/api-client";
import { validateAvailability } from "@/lib/availability";

import { useAvailability, useSaveAvailability } from "../api";
import { useAvailabilityDirty, useAvailabilityEditor } from "../store";
import { BarterCard } from "./barter-card";
import { BookingRulesCard } from "./booking-rules";
import { PricingPanel, usePricingDraft } from "./pricing-panel";
import { TimeOffCard } from "./time-off";
import { UnsavedChangesDialog, type BlockedAction } from "./unsaved-changes-dialog";
import { WeeklyHours } from "./weekly-hours";

type Tab = "availability" | "pricing";

const TABS = [
  { value: "availability", label: "Availability", icon: <CalendarIcon /> },
  { value: "pricing", label: "Pricing", icon: <CurrencyCircleDollarIcon /> },
] satisfies { value: Tab; label: string; icon: React.ReactNode }[];

const TIMEZONES = [
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (GST)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT)" },
  { value: "Europe/London", label: "Europe/London (GMT)" },
  { value: "America/New_York", label: "America/New_York (ET)" },
];

export function AvailabilityPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>(
    searchParams.get("tab") === "pricing" ? "pricing" : "availability",
  );
  const [blocked, setBlocked] = useState<(BlockedAction & { tab?: Tab }) | null>(null);

  const { data: user } = useCurrentUser();
  const { data: bookings } = useBookings();
  const availability = useAvailability();
  const saveAvailability = useSaveAvailability();
  const draft = useAvailabilityEditor((state) => state.draft);
  const loadDraft = useAvailabilityEditor((state) => state.load);
  const setTimezone = useAvailabilityEditor((state) => state.setTimezone);
  const availabilityDirty = useAvailabilityDirty();
  const pricing = usePricingDraft();

  // Fresh server data (first load, or after a save) resets the editor.
  useEffect(() => {
    if (availability.data) loadDraft(availability.data);
  }, [availability.data, loadDraft]);

  const isDirty = tab === "availability" ? availabilityDirty : pricing.isDirty;
  const saving = tab === "availability" ? saveAvailability.isPending : pricing.saving;

  const onBlockedNavigation = useCallback(
    (href: string) => setBlocked({ type: "leave", href }),
    [],
  );
  useUnsavedChanges(isDirty, onBlockedNavigation);

  /** Saves whichever tab is open. Returns false if there was nothing valid to save. */
  async function save() {
    try {
      if (tab === "pricing") {
        if (pricing.problem) {
          toast.error(pricing.problem);
          return false;
        }
        await pricing.save();
        toast.success("Prices saved", { description: "New requests use these prices." });
        return true;
      }

      const current = useAvailabilityEditor.getState().draft;
      if (!current) return false;
      const problem = validateAvailability(current);
      if (problem) {
        toast.error(problem);
        return false;
      }
      await saveAvailability.mutateAsync(current);
      toast.success("Availability saved", {
        description: "Calls you've already booked stay as they are.",
      });
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  }

  function discard() {
    if (tab === "pricing") pricing.discard();
    else useAvailabilityEditor.getState().discard();
  }

  function changeTab(next: Tab) {
    if (next === tab) return;
    if (!isDirty) return setTab(next);
    const label = TABS.find((t) => t.value === next)!.label;
    setBlocked({ type: "switch-tab", tabLabel: label, tab: next });
  }

  /** Carries on with whatever the dialog interrupted. */
  function continueBlocked() {
    if (!blocked) return;
    setBlocked(null);
    if (blocked.type === "leave") router.push(blocked.href);
    else if (blocked.tab) setTab(blocked.tab);
  }

  return (
    <PageContainer className="pb-28">
      <PageHeader
        backLink={
          <GuardedLink
            href="/dashboard/bookings"
            className="flex items-center gap-1.5 self-start text-sm font-medium text-muted hover:text-ink"
          >
            <ArrowLeftIcon className="size-3.5" /> Bookings
          </GuardedLink>
        }
        title="Availability & pricing"
        description="Set when people can book you, and what your calls cost."
        actions={
          <>
            {tab === "availability" && draft && (
              <>
                <label htmlFor="timezone" className="sr-only">
                  Timezone
                </label>
                <Select
                  id="timezone"
                  variant="outline"
                  icon={<GlobeIcon />}
                  value={draft.timezone}
                  onChange={(event) => setTimezone(event.target.value)}
                >
                  {TIMEZONES.map((zone) => (
                    <option key={zone.value} value={zone.value}>
                      {zone.label}
                    </option>
                  ))}
                </Select>
              </>
            )}
            <Button onClick={() => void save()} disabled={!isDirty} loading={saving}>
              Save {tab}
            </Button>
          </>
        }
      />

      <Segmented
        label="Settings"
        value={tab}
        onChange={changeTab}
        options={TABS}
        className="self-start"
      />

      <div role="tabpanel" aria-label={tab === "availability" ? "Availability" : "Pricing"}>
        {tab === "pricing" ? (
          pricing.query.error ? (
            <ErrorState
              message={getErrorMessage(pricing.query.error)}
              onRetry={() => pricing.query.refetch()}
            />
          ) : (
            <PricingPanel state={pricing} />
          )
        ) : availability.error ? (
          <ErrorState
            message={getErrorMessage(availability.error)}
            onRetry={() => availability.refetch()}
            retrying={availability.isRefetching}
          />
        ) : !draft ? (
          <div aria-busy className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <Skeleton className="h-[520px] rounded-card" />
            <div className="flex flex-col gap-4">
              <Skeleton className="h-44 rounded-card" />
              <Skeleton className="h-52 rounded-card" />
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <WeeklyHours />
            <div className="flex flex-col gap-4">
              <TimeOffCard />
              <BookingRulesCard />
              <BarterCard />
            </div>
          </div>
        )}
      </div>

      <BookingLinkPill link={bookings?.bookingLink ?? `creators.app/${user?.username ?? "you"}`} />

      <UnsavedChangesDialog
        action={blocked}
        subject={tab}
        saving={saving}
        onKeepEditing={() => setBlocked(null)}
        onDiscard={() => {
          discard();
          continueBlocked();
        }}
        onSave={async () => {
          if (await save()) continueBlocked();
        }}
      />
    </PageContainer>
  );
}
