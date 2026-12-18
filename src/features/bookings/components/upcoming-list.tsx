"use client";

import Link from "next/link";
import { CalendarXIcon, ClockIcon, VideoCameraIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { dateTile, formatDuration, formatINR, formatTimeRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/domain";

import { getCallPhase, minutesUntil } from "../call-timing";
import { CallTypeIcon, callTypeLabel } from "./call-meta";
import { EmptyState } from "./states";

type UpcomingListProps = {
  bookings: Booking[];
  now: Date;
  onShowDetails: (booking: Booking) => void;
  onCancel: (booking: Booking) => void;
};

export function UpcomingList({ bookings, now, onShowDetails, onCancel }: UpcomingListProps) {
  if (bookings.length === 0) {
    return (
      <EmptyState
        icon={<CalendarXIcon />}
        title="No upcoming calls"
        description="Accepted requests show up here. Share your booking link to get more."
      />
    );
  }

  return (
    <ul className="divide-y divide-line rounded-card border border-line">
      {bookings.map((booking) => (
        <UpcomingRow
          key={booking.id}
          booking={booking}
          now={now}
          onShowDetails={onShowDetails}
          onCancel={onCancel}
        />
      ))}
    </ul>
  );
}

type UpcomingRowProps = Omit<UpcomingListProps, "bookings"> & { booking: Booking };

function UpcomingRow({ booking, now, onShowDetails, onCancel }: UpcomingRowProps) {
  const tile = dateTile(booking.startAt, now);
  const phase = getCallPhase(booking, now);

  return (
    <li className="flex flex-wrap items-center gap-4 px-4 py-4 sm:flex-nowrap sm:px-5">
      <div
        className={cn(
          "flex w-14 shrink-0 flex-col items-center gap-0.5 rounded-btn py-2",
          tile.today ? "bg-ink text-white" : "bg-surface-muted text-ink",
        )}
      >
        <span
          className={cn(
            "text-[10px] leading-[13px] font-semibold tracking-[0.5px]",
            tile.today ? "text-on-dark" : "text-subtle",
          )}
        >
          {tile.label}
        </span>
        <span className="text-xl font-semibold">{tile.day}</span>
      </div>

      {/* On phones the actions wrap onto their own line so the name and time stay readable. */}
      <div className="flex min-w-0 flex-1 basis-[calc(100%-72px)] items-start gap-2 sm:basis-auto">
        <Avatar name={booking.requester.name} />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="truncate text-base font-semibold text-ink">{booking.requester.name}</p>
          <p className="flex items-start gap-2 text-sm text-muted sm:items-center">
            <CallTypeIcon type={booking.type} className="mt-[3px] size-[13px] shrink-0 sm:mt-0" />
            <span className="sm:truncate">
              {formatTimeRange(booking.startAt, booking.endAt)} · {callTypeLabel(booking.type)} ·{" "}
              {booking.durationMin} min · {formatINR(booking.priceInr)}
            </span>
          </p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <RowStatus
          booking={booking}
          now={now}
          today={tile.today}
          onShowDetails={() => onShowDetails(booking)}
        />
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`More options for the call with ${booking.requester.name}`}
            className="flex size-[34px] items-center justify-center rounded-lg text-lg leading-none font-bold text-ink-soft hover:bg-surface-muted"
          >
            ⋯
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => onShowDetails(booking)}>
              View details
            </DropdownMenuItem>
            <DropdownMenuItem
              destructive
              disabled={phase === "live"}
              onSelect={() => onCancel(booking)}
            >
              Cancel call
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </li>
  );
}

type RowStatusProps = { booking: Booking; now: Date; today: boolean; onShowDetails: () => void };

function RowStatus({ booking, now, today, onShowDetails }: RowStatusProps) {
  const phase = getCallPhase(booking, now);
  const lobbyHref = `/dashboard/bookings/call/${booking.id}`;

  if (phase === "live") {
    const startedAgo = formatDuration(-minutesUntil(booking.startAt, now));
    return (
      <>
        <Chip tone="live" size="md">
          <span className="size-1.5 rounded-full bg-live" aria-hidden /> Live · started {startedAgo}{" "}
          ago
        </Chip>
        <Button asChild variant="danger" size="sm">
          <Link href={lobbyHref}>
            <VideoCameraIcon /> Join now
          </Link>
        </Button>
      </>
    );
  }

  if (phase === "joinable") {
    return (
      <>
        <Chip tone="success" size="md">
          <ClockIcon /> Starts in {formatDuration(minutesUntil(booking.startAt, now))}
        </Chip>
        <Button asChild size="sm">
          <Link href={lobbyHref}>
            <VideoCameraIcon /> Join
          </Link>
        </Button>
      </>
    );
  }

  if (today) {
    return (
      <Chip tone="plain" size="md">
        <ClockIcon /> Starts in {formatDuration(minutesUntil(booking.startAt, now))}
      </Chip>
    );
  }

  return (
    <Button variant="secondary" size="sm" onClick={onShowDetails}>
      Details
    </Button>
  );
}
