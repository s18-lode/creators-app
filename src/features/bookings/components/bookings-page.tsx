"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarIcon,
  CaretRightIcon,
  HandshakeIcon,
  TrayIcon,
  UsersIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { PageContainer, PageHeader } from "@/features/dashboard/components/page-header";
import { useNow } from "@/hooks/use-now";
import { getErrorMessage } from "@/lib/api-client";
import { formatRelativeDay, formatTime } from "@/lib/format";
import { firstName, pluralize } from "@/lib/utils";
import type { Booking, RequesterKind } from "@/types/domain";

import {
  useAcceptRequest,
  useBookings,
  useCancelAllBookings,
  useCancelBooking,
  useDeclineRequest,
} from "../queries";
import type { BookingsOverview, PendingRequest } from "../types";
import { AiAgentBanner } from "./ai-agent-banner";
import { BookingLinkPill } from "./booking-link-pill";
import { BookingPanel } from "./booking-panel";
import { BookingsIntro } from "./bookings-intro";
import { ConfirmDialog } from "./confirm-dialog";
import { DeclineDialog } from "./decline-dialog";
import { NextCallCard } from "./next-call-card";
import { RequestCard } from "./request-card";
import { RequestPanel } from "./request-panel";
import { SectionHeading } from "./section-heading";
import { BookingsSkeleton, EmptyState, ErrorState } from "./states";
import { StatCards } from "./stat-cards";
import { SummaryCards } from "./summary-cards";
import { UpcomingList } from "./upcoming-list";

export function BookingsPage() {
  const { data, isLoading, error, refetch, isRefetching } = useBookings();
  const isSetUp = data?.setupComplete !== false;

  return (
    <PageContainer className={isSetUp ? "lg:gap-8" : "lg:pt-10"}>
      <PageHeader
        title="Bookings"
        description={
          isSetUp
            ? "Manage 1:1 call requests from fans and brands, and your upcoming calls."
            : "Get booked for 1:1 calls by fans and brands."
        }
        actions={
          data?.setupComplete && (
            <>
              <Button asChild variant="secondary">
                <Link href="/dashboard/bookings/availability">
                  <CalendarIcon /> Manage availability & Pricing
                </Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard/brands">
                  <HandshakeIcon /> Schedule a brand call
                </Link>
              </Button>
            </>
          )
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
      ) : data.setupComplete ? (
        <BookingsDashboard data={data} />
      ) : (
        <BookingsIntro />
      )}
    </PageContainer>
  );
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function BookingsDashboard({ data }: { data: BookingsOverview }) {
  const now = useNow();
  const accept = useAcceptRequest();
  const decline = useDeclineRequest();
  const cancelBooking = useCancelBooking();
  const cancelAll = useCancelAllBookings();

  const [audience, setAudience] = useState<RequesterKind>("fan");
  const [viewing, setViewing] = useState<PendingRequest | null>(null);
  const [declining, setDeclining] = useState<PendingRequest | null>(null);
  const [inspecting, setInspecting] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  const [confirmCancelAll, setConfirmCancelAll] = useState(false);

  const fanRequests = data.requests.filter((r) => r.requester.kind === "fan");
  const brandRequests = data.requests.filter((r) => r.requester.kind === "brand");
  const visibleRequests = audience === "fan" ? fanRequests : brandRequests;

  const nextCall = data.upcoming[0];
  const upcomingThisWeek = data.upcoming.filter(
    (b) => Date.parse(b.startAt) - now.getTime() < WEEK_MS,
  );
  const cancellable = data.upcoming.filter((b) => Date.parse(b.startAt) > now.getTime());

  const acceptingId = accept.isPending ? accept.variables : undefined;
  const acceptRequest = (request: PendingRequest) =>
    accept.mutate(request.id, { onSuccess: () => setViewing(null) });

  return (
    <>
      <StatCards stats={data.stats} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          {/* On narrow screens the right column drops below, so surface the next call up here. */}
          <div className="xl:hidden">
            <NextCallCard booking={nextCall} now={now} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Segmented
              label="Show requests from"
              value={audience}
              onChange={setAudience}
              options={[
                { value: "brand", label: "Brands" },
                { value: "fan", label: "Fans" },
              ]}
            />
            <Link
              href="/dashboard/bookings/history"
              className="flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-ink"
            >
              Past calls <CaretRightIcon className="size-3" aria-hidden />
            </Link>
          </div>

          <section aria-labelledby="needs-response" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionHeading
                id="needs-response"
                title="Needs your response"
                count={visibleRequests.length}
              />
              <p className="text-xs text-subtle">
                Unanswered requests expire after 48h, or 2h before the call
              </p>
            </div>

            {visibleRequests.length === 0 ? (
              <EmptyState
                icon={audience === "fan" ? <TrayIcon /> : <UsersIcon />}
                title="You're all caught up"
                description={`New ${audience === "fan" ? "fan" : "brand"} requests will show up here.`}
              />
            ) : (
              visibleRequests.map((request) => (
                <RequestCard
                  key={request.id}
                  request={request}
                  now={now}
                  selected={viewing?.id === request.id}
                  accepting={acceptingId === request.id}
                  onViewDetails={() => setViewing(request)}
                  onDecline={() => setDeclining(request)}
                  onAccept={() => acceptRequest(request)}
                />
              ))
            )}
          </section>

          <section aria-labelledby="upcoming" className="flex flex-col gap-3">
            <SectionHeading id="upcoming" title="Upcoming" count={data.upcoming.length} />
            <UpcomingList
              bookings={data.upcoming}
              now={now}
              onShowDetails={setInspecting}
              onCancel={setCancelling}
            />
            {cancellable.length > 0 && (
              <Button
                variant="danger"
                size="sm"
                className="mt-1 self-center"
                onClick={() => setConfirmCancelAll(true)}
              >
                Cancel all upcoming calls
              </Button>
            )}
          </section>
        </div>

        <aside aria-label="Summary" className="flex flex-col gap-4">
          <SummaryCards
            fanRequests={fanRequests.length}
            brandRequests={brandRequests.length}
            upcomingThisWeek={upcomingThisWeek.length}
            nextCallLabel={
              nextCall &&
              `${formatRelativeDay(nextCall.startAt, now)}, ${formatTime(nextCall.startAt)}`
            }
            earnedThisMonth={data.stats.earnedThisMonth}
            earnedChangePct={data.stats.earnedChangePct}
          />
          <div className="hidden xl:block">
            <NextCallCard booking={nextCall} now={now} />
          </div>
          <AiAgentBanner />
        </aside>
      </div>

      <BookingLinkPill link={data.bookingLink} />

      <RequestPanel
        request={viewing}
        now={now}
        accepting={Boolean(viewing) && acceptingId === viewing?.id}
        onClose={() => setViewing(null)}
        onAccept={acceptRequest}
        onDecline={(request) => {
          setViewing(null);
          setDeclining(request);
        }}
      />
      <DeclineDialog
        request={declining}
        submitting={decline.isPending}
        onClose={() => setDeclining(null)}
        onSubmit={(payload) =>
          declining &&
          decline.mutate({ id: declining.id, payload }, { onSuccess: () => setDeclining(null) })
        }
      />
      <BookingPanel
        booking={inspecting}
        now={now}
        onClose={() => setInspecting(null)}
        onCancel={(booking) => {
          setInspecting(null);
          setCancelling(booking);
        }}
      />
      <ConfirmDialog
        open={Boolean(cancelling)}
        onOpenChange={(open) => !open && setCancelling(null)}
        title={`Cancel your call with ${cancelling ? firstName(cancelling.requester.name) : ""}?`}
        description="They'll get a full refund and your booking link to pick another time."
        confirmLabel="Cancel call"
        cancelLabel="Keep call"
        loading={cancelBooking.isPending}
        onConfirm={() =>
          cancelling &&
          cancelBooking.mutate(cancelling.id, { onSuccess: () => setCancelling(null) })
        }
      />
      <ConfirmDialog
        open={confirmCancelAll}
        onOpenChange={setConfirmCancelAll}
        title={`Cancel ${pluralize(cancellable.length, "upcoming call")}?`}
        description="Everyone gets a full refund and your booking link to pick another time. Calls already in progress aren't affected. This can't be undone."
        confirmLabel="Cancel all calls"
        cancelLabel="Keep calls"
        loading={cancelAll.isPending}
        onConfirm={() =>
          cancelAll.mutate(undefined, { onSuccess: () => setConfirmCancelAll(false) })
        }
      />
    </>
  );
}
