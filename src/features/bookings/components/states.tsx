"use client";

import { ArrowClockwiseIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function BookingsSkeleton() {
  return (
    <div aria-busy aria-label="Loading bookings" className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[134px]" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-11 w-44" />
          <Skeleton className="h-[170px] rounded-card" />
          <Skeleton className="h-[170px] rounded-card" />
        </div>
        <Skeleton className="h-[191px] rounded-card" />
      </div>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry: () => void;
  retrying?: boolean;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-card border border-line px-6 py-12 text-center"
    >
      <WarningCircleIcon className="size-6 text-danger" aria-hidden />
      <div>
        <p className="text-base font-semibold">We couldn&apos;t load this page</p>
        <p className="mt-1 text-xs text-muted">{message}</p>
      </div>
      <Button variant="secondary" size="sm" onClick={onRetry} loading={retrying}>
        <ArrowClockwiseIcon /> Try again
      </Button>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-card border border-dashed border-line px-6 py-10 text-center">
      <span className="text-muted [&_svg]:size-5">{icon}</span>
      <p className="text-base font-semibold text-ink">{title}</p>
      <p className="max-w-xs text-xs text-muted">{description}</p>
    </div>
  );
}
