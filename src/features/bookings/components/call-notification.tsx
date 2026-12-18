"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { VideoCameraIcon, XIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { formatDuration } from "@/lib/format";
import { readSession, writeSession } from "@/lib/storage";
import { firstName } from "@/lib/utils";

import { getCallPhase, minutesUntil } from "../call-timing";
import { useBookings } from "../queries";
import { callTypeLabel } from "./call-meta";

export const DISMISSED_ALERTS_KEY = "creators:dismissed-call-alerts";
const SNOOZE_MS = 5 * 60_000;
const FOREVER = Number.MAX_SAFE_INTEGER;

/** key = `${bookingId}:${phase}`, value = hide until (ms timestamp) */
type HiddenAlerts = Record<string, number>;

/**
 * Heads-up for the next call, shown on every dashboard page except Bookings
 * (which already has the "Next call" card): 10 minutes before, and once it starts.
 */
export function CallNotification() {
  const pathname = usePathname();
  const now = useNow(10_000);
  const { data } = useBookings();
  const [hidden, setHidden] = useState<HiddenAlerts>({});

  useEffect(() => setHidden(readSession<HiddenAlerts>(DISMISSED_ALERTS_KEY, {})), []);

  const next = data?.setupComplete ? data.upcoming[0] : undefined;
  if (!next || pathname.startsWith("/dashboard/bookings")) return null;

  const phase = getCallPhase(next, now);
  if (phase !== "joinable" && phase !== "live") return null;

  const alertKey = `${next.id}:${phase}`;
  if ((hidden[alertKey] ?? 0) > now.getTime()) return null;

  function hideUntil(timestamp: number) {
    const updated = { ...hidden, [alertKey]: timestamp };
    setHidden(updated);
    writeSession(DISMISSED_ALERTS_KEY, updated);
  }

  const live = phase === "live";
  const name = firstName(next.requester.name);
  const lobbyHref = `/dashboard/bookings/call/${next.id}`;

  return (
    <div
      role="alertdialog"
      aria-label={live ? "Your call has started" : "Your call is coming up"}
      className="fixed inset-x-3 bottom-16 z-40 animate-slide-in-right sm:top-6 sm:right-6 sm:bottom-auto sm:left-auto sm:w-[360px]"
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-notification">
        <div className="flex items-start gap-3">
          <Avatar name={next.requester.name} size="md" />
          <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
            <p className="flex items-center gap-1.5 text-2xs font-semibold tracking-[0.4px] uppercase">
              {live ? (
                <span className="flex items-center gap-1.5 text-live">
                  <span className="size-1.5 animate-pulse rounded-full bg-live" aria-hidden /> Live
                  now
                </span>
              ) : (
                <span className="text-muted">
                  Starts in {formatDuration(minutesUntil(next.startAt, now))}
                </span>
              )}
            </p>
            <p className="text-md font-semibold text-ink">
              {live
                ? `${name} is waiting — your call has started`
                : `Your call with ${name} is coming up`}
            </p>
            <p className="text-xs text-muted">
              {next.requester.name} · {callTypeLabel(next.type)} · {next.durationMin} min
            </p>
          </div>
          <button
            type="button"
            onClick={() => hideUntil(FOREVER)}
            aria-label="Dismiss"
            className="rounded p-0.5 text-subtle hover:bg-surface-muted hover:text-ink"
          >
            <XIcon className="size-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {live ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => hideUntil(FOREVER)}>
                Dismiss
              </Button>
              <Button asChild variant="danger" size="sm">
                <Link href={lobbyHref}>
                  <VideoCameraIcon /> Join now
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => hideUntil(now.getTime() + SNOOZE_MS)}
              >
                Remind me in 5 min
              </Button>
              <Button asChild size="sm">
                <Link href={lobbyHref}>Open lobby</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
