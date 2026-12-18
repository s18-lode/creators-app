"use client";

import { CalendarIcon, WalletIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { formatDay, formatINR, formatTimeRange } from "@/lib/format";
import { firstName } from "@/lib/utils";

import type { PendingRequest } from "../types";
import { CallTypeIcon, callTypeLabel } from "./call-meta";
import { DetailRow } from "./detail-row";
import { describeRequester, RespondByChip } from "./request-card";

type RequestPanelProps = {
  request: PendingRequest | null;
  now: Date;
  accepting: boolean;
  onClose: () => void;
  onDecline: (request: PendingRequest) => void;
  onAccept: (request: PendingRequest) => void;
};

export function RequestPanel({
  request,
  now,
  accepting,
  onClose,
  onDecline,
  onAccept,
}: RequestPanelProps) {
  return (
    <Sheet open={Boolean(request)} onOpenChange={(open) => !open && onClose()}>
      {request && (
        <SheetContent title={`Request from ${request.requester.name}`}>
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6 sm:p-7">
            <div className="flex items-start gap-3.5 pr-8">
              <Avatar name={request.requester.name} size="lg" />
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="text-[19px] leading-[25px] font-semibold text-ink">
                  {request.requester.name}
                </h2>
                <p className="text-sm text-muted">
                  {request.requester.handle}
                  {request.requester.fanSince && ` · Fan since ${request.requester.fanSince}`}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <Chip>{describeRequester(request.requester)}</Chip>
                  <RespondByChip request={request} now={now} />
                </div>
              </div>
            </div>

            <hr className="border-line" />

            <div className="flex flex-col gap-3.5">
              <DetailRow icon={<CallTypeIcon type={request.type} />} label="Call">
                <p className="text-base font-semibold text-ink">
                  {callTypeLabel(request.type)} call · {request.durationMin} min
                </p>
              </DetailRow>
              <DetailRow icon={<CalendarIcon />} label="When">
                <p className="text-base font-semibold text-ink">
                  {formatDay(request.startAt)} · {formatTimeRange(request.startAt, request.endAt)}{" "}
                  IST
                </p>
                {request.competing > 0 && (
                  <p className="text-xs leading-[17px] text-subtle">
                    {request.competing} other request{request.competing === 1 ? "" : "s"} for this
                    time — the first one you accept gets the slot.
                  </p>
                )}
              </DetailRow>
              <DetailRow icon={<WalletIcon />} label="Payment">
                <p className="text-base font-semibold text-ink">
                  {formatINR(request.priceInr)} paid
                </p>
                <p className="text-xs leading-[17px] text-subtle">
                  Held safely until you accept. Refunded to {firstName(request.requester.name)}{" "}
                  automatically if you decline.
                </p>
              </DetailRow>
            </div>

            {request.message && (
              <div className="flex flex-col gap-1.5 rounded-xl bg-surface-muted px-4 py-3.5">
                <p className="text-xs font-semibold text-muted">
                  Message from {firstName(request.requester.name)}
                </p>
                <p className="text-base leading-[21px] text-ink-soft">“{request.message}”</p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5 border-t border-line px-6 py-4 sm:px-7">
            <Button
              variant="danger-outline"
              onClick={() => onDecline(request)}
              disabled={accepting}
            >
              Decline
            </Button>
            <Button onClick={() => onAccept(request)} loading={accepting}>
              Accept
            </Button>
          </div>
        </SheetContent>
      )}
    </Sheet>
  );
}
