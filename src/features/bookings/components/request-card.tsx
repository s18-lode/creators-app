"use client";

import { CalendarIcon, CaretRightIcon, CheckIcon, ClockIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { formatDay, formatINR, formatTimeRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Requester } from "@/types/domain";

import { formatTimeLeft, minutesLeftToRespond } from "../call-timing";
import type { PendingRequest } from "../types";
import { CallTypeIcon, callTypeLabel } from "./call-meta";

export function describeRequester(requester: Requester) {
  if (requester.kind === "brand") return "Brand collaboration";
  if (requester.pastCalls === 0) return "First-time booking";
  return `Booked ${requester.pastCalls} call${requester.pastCalls === 1 ? "" : "s"} before`;
}

export function RespondByChip({ request, now }: { request: PendingRequest; now: Date }) {
  return (
    <Chip tone="warning">
      <ClockIcon /> Respond in {formatTimeLeft(minutesLeftToRespond(request, now))}
    </Chip>
  );
}

export function CompetingRequestsNote({ count, className }: { count: number; className?: string }) {
  if (count === 0) return null;
  return (
    <p
      className={cn(
        "inline-flex items-center gap-1.5 self-start rounded-md bg-white px-2 py-1 text-2xs font-medium text-ink-soft",
        className,
      )}
    >
      <ClockIcon className="size-[11px]" aria-hidden />
      {count} other request{count === 1 ? "" : "s"} for this time · the first one you accept gets
      the slot
    </p>
  );
}

type RequestCardProps = {
  request: PendingRequest;
  now: Date;
  selected?: boolean;
  accepting: boolean;
  onViewDetails: () => void;
  onDecline: () => void;
  onAccept: () => void;
};

export function RequestCard({
  request,
  now,
  selected,
  accepting,
  onViewDetails,
  onDecline,
  onAccept,
}: RequestCardProps) {
  const { requester } = request;

  return (
    <article
      aria-label={`Request from ${requester.name}`}
      className={cn(
        "flex flex-col gap-3.5 rounded-card border bg-white p-5",
        selected ? "border-2 border-ink p-[19px]" : "border-line",
      )}
    >
      <div className="flex items-start gap-2">
        <Avatar name={requester.name} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-md font-semibold text-ink">{requester.name}</h3>
            <Chip tone="plain">
              <CallTypeIcon type={request.type} />
              {callTypeLabel(request.type)} · {request.durationMin} min
            </Chip>
          </div>
          <p className="truncate text-sm text-muted">
            {requester.handle} · {describeRequester(requester)}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <span className="text-md font-semibold text-ink">{formatINR(request.priceInr)}</span>
          <RespondByChip request={request} now={now} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-sm font-medium text-ink-soft">
          <CalendarIcon className="size-3.5" aria-hidden />
          {formatDay(request.startAt)} · {formatTimeRange(request.startAt, request.endAt)}
        </p>
        <CompetingRequestsNote count={request.competing} className="bg-surface-muted" />
        {request.message && (
          <p className="line-clamp-2 text-sm leading-[19px] text-muted">“{request.message}”</p>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onViewDetails}
          className="flex items-center gap-1 text-sm font-medium text-ink-soft hover:text-ink"
        >
          View details <CaretRightIcon className="size-3" aria-hidden />
        </button>
        <div className="ml-auto flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={onDecline} disabled={accepting}>
            Decline
          </Button>
          <Button size="sm" onClick={onAccept} loading={accepting}>
            {!accepting && <CheckIcon weight="bold" />}
            Accept
          </Button>
        </div>
      </div>
    </article>
  );
}
