"use client";

import Link from "next/link";
import {
  CalendarIcon,
  CaretRightIcon,
  ClockIcon,
  TrayIcon,
  WalletIcon,
} from "@phosphor-icons/react";

import { Skeleton } from "@/components/ui/skeleton";
import { useBookings } from "@/features/bookings/queries";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useNow } from "@/hooks/use-now";
import { TIMEZONE } from "@/lib/constants";
import { formatINR, formatRelativeDay, formatTime } from "@/lib/format";

import { PageContainer } from "./page-header";

function greeting(now: Date) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", timeZone: TIMEZONE }).format(now),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function HomePage() {
  const now = useNow(60_000);
  const { data: user } = useCurrentUser();
  const { data: bookings, isLoading } = useBookings();
  const nextCall = bookings?.upcoming[0];

  const tiles = [
    {
      label: "Requests waiting",
      value: bookings?.requests.length ?? 0,
      icon: TrayIcon,
      href: "/dashboard/bookings",
    },
    {
      label: "Next call",
      value: nextCall
        ? `${formatRelativeDay(nextCall.startAt, now)}, ${formatTime(nextCall.startAt)}`
        : "None",
      icon: ClockIcon,
      href: "/dashboard/bookings",
    },
    {
      label: "Upcoming calls",
      value: bookings?.upcoming.length ?? 0,
      icon: CalendarIcon,
      href: "/dashboard/bookings",
    },
    {
      label: "Earned this month",
      value: formatINR(bookings?.stats.earnedThisMonth ?? 0),
      icon: WalletIcon,
      href: "/dashboard/wallet",
    },
  ];

  return (
    <PageContainer>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl font-semibold text-ink">
          {greeting(now)}, {user?.firstName ?? "there"}
        </h1>
        <p className="text-base text-muted">
          Here&apos;s what&apos;s happening with your page today.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, href }) =>
          isLoading ? (
            <Skeleton key={label} className="h-[92px] rounded-card" />
          ) : (
            <Link
              key={label}
              href={href}
              className="group flex flex-col gap-2 rounded-card border border-line p-4 hover:border-line-strong"
            >
              <span className="flex items-center gap-2 text-sm font-medium text-muted">
                <Icon className="size-4" aria-hidden /> {label}
              </span>
              <span className="flex items-center justify-between text-xl font-semibold text-ink">
                {value}
                <CaretRightIcon
                  className="size-4 text-subtle transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </Link>
          ),
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {["Recent activity", "Your website"].map((title) => (
          <div key={title} className="flex flex-col gap-3 rounded-card border border-line p-5">
            <p className="text-md font-semibold text-ink">{title}</p>
            {[80, 55, 80, 55, 80, 55].map((width, i) => (
              <span
                key={i}
                aria-hidden
                className={`h-2.5 rounded-full ${i === 0 ? "bg-line-strong" : "bg-line"}`}
                style={{ width: `${width}%` }}
              />
            ))}
            <p className="text-2xs text-subtle">Coming soon</p>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
