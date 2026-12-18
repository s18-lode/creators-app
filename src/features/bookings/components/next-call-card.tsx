"use client";

import Link from "next/link";
import { CalendarCheckIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { formatDuration, formatRelativeDay, formatTime } from "@/lib/format";
import { firstName } from "@/lib/utils";
import type { Booking } from "@/types/domain";

import { getCallPhase, joinOpensAt, minutesUntil } from "../call-timing";
import { callTypeLabel } from "./call-meta";

export function NextCallCard({ booking, now }: { booking?: Booking; now: Date }) {
  if (!booking) {
    return (
      <div className="flex flex-col gap-3.5 rounded-card bg-ink p-5 text-white">
        <Chip tone="dark" className="self-start">
          Next call
        </Chip>
        <p className="flex items-center gap-2 text-base font-semibold">
          <CalendarCheckIcon className="size-4 text-on-dark" aria-hidden /> No calls scheduled
        </p>
        <p className="text-2xs text-subtle">Accepted requests will show up here.</p>
      </div>
    );
  }

  const phase = getCallPhase(booking, now);
  const lobbyHref = `/dashboard/bookings/call/${booking.id}`;
  const minutesToStart = minutesUntil(booking.startAt, now);

  return (
    <div aria-live="polite" className="flex flex-col gap-3.5 rounded-card bg-ink p-5 text-white">
      <div className="flex items-center justify-between gap-2">
        <Chip tone={phase === "live" ? "live" : "dark"}>
          {phase === "live" ? "Live now" : "Next call"}
        </Chip>
        <span className="text-xs font-medium text-on-dark">
          {phase === "live"
            ? `Started ${formatDuration(-minutesToStart)} ago`
            : `in ${formatDuration(minutesToStart)}`}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Avatar name={booking.requester.name} size="md" tone="onDark" />
        <div className="flex min-w-0 flex-col gap-[3px]">
          <p className="truncate text-md font-semibold">{booking.requester.name}</p>
          <p className="truncate text-xs text-on-dark">
            {formatRelativeDay(booking.startAt, now)} · {formatTime(booking.startAt)} ·{" "}
            {callTypeLabel(booking.type)} · {booking.durationMin} min
          </p>
        </div>
      </div>

      {phase === "scheduled" && (
        <>
          <Button size="sm" block disabled className="disabled:bg-chip-dark disabled:text-on-dark">
            Opens at {formatTime(joinOpensAt(booking.startAt))}
          </Button>
          <p className="text-2xs text-subtle">You can join 10 minutes before the call.</p>
        </>
      )}
      {phase === "joinable" && (
        <>
          <Button asChild variant="inverse" size="sm" block>
            <Link href={lobbyHref}>Join call</Link>
          </Button>
          <p className="text-2xs text-subtle">
            Check your camera and mic in the lobby before you join.
          </p>
        </>
      )}
      {phase === "live" && (
        <>
          <Button asChild variant="danger" size="sm" block>
            <Link href={lobbyHref}>Join now</Link>
          </Button>
          <p className="text-2xs text-subtle">
            {firstName(booking.requester.name)} is waiting for you.
          </p>
        </>
      )}
    </div>
  );
}
