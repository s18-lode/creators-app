"use client";

import Link from "next/link";
import { ArrowLeftIcon, ClockCounterClockwiseIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Chip } from "@/components/ui/chip";
import { PageContainer, PageHeader } from "@/features/dashboard/components/page-header";
import { getErrorMessage } from "@/lib/api-client";
import { formatDay, formatINR, formatTimeRange } from "@/lib/format";

import { useBookings } from "../queries";
import { callTypeLabel } from "./call-meta";
import { BookingsSkeleton, EmptyState, ErrorState } from "./states";

export function PastCallsPage() {
  const { data, isLoading, error, refetch, isRefetching } = useBookings();

  return (
    <PageContainer>
      <PageHeader
        title="Past calls"
        description="Completed and cancelled calls."
        backLink={
          <Link
            href="/dashboard/bookings"
            className="flex items-center gap-1.5 self-start text-sm font-medium text-muted hover:text-ink"
          >
            <ArrowLeftIcon className="size-3.5" /> Bookings
          </Link>
        }
      />

      {isLoading ? (
        <BookingsSkeleton />
      ) : error || !data ? (
        <ErrorState
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
          retrying={isRefetching}
        />
      ) : data.past.length === 0 ? (
        <EmptyState
          icon={<ClockCounterClockwiseIcon />}
          title="No past calls yet"
          description="Finished calls will be listed here."
        />
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line">
          {data.past.map((booking) => (
            <li key={booking.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <Avatar name={booking.requester.name} />
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold text-ink">{booking.requester.name}</p>
                <p className="text-sm text-muted">
                  {formatDay(booking.startAt)} · {formatTimeRange(booking.startAt, booking.endAt)} ·{" "}
                  {callTypeLabel(booking.type)} · {booking.durationMin} min
                </p>
              </div>
              <span className="text-base font-semibold text-ink">
                {formatINR(booking.priceInr)}
              </span>
              <Chip tone={booking.status === "cancelled" ? "live" : "success"}>
                {booking.status === "cancelled" ? "Cancelled · refunded" : "Completed"}
              </Chip>
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
