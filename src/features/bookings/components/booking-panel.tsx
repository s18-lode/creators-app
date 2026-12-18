"use client";

import Link from "next/link";
import { CalendarIcon, WalletIcon } from "@phosphor-icons/react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { formatDay, formatINR, formatTimeRange } from "@/lib/format";
import type { Booking } from "@/types/domain";

import { getCallPhase } from "../call-timing";
import { CallTypeIcon, callTypeLabel } from "./call-meta";
import { DetailRow } from "./detail-row";

type BookingPanelProps = {
  booking: Booking | null;
  now: Date;
  onClose: () => void;
  onCancel: (booking: Booking) => void;
};

/** Details of a confirmed call, opened from the Upcoming list. */
export function BookingPanel({ booking, now, onClose, onCancel }: BookingPanelProps) {
  const phase = booking ? getCallPhase(booking, now) : "scheduled";
  const canJoin = phase === "joinable" || phase === "live";

  return (
    <Sheet open={Boolean(booking)} onOpenChange={(open) => !open && onClose()}>
      {booking && (
        <SheetContent title={`Call with ${booking.requester.name}`}>
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6 sm:p-7">
            <div className="flex items-start gap-3.5 pr-8">
              <Avatar name={booking.requester.name} size="lg" />
              <div className="flex flex-col gap-1">
                <h2 className="text-[19px] leading-[25px] font-semibold text-ink">
                  {booking.requester.name}
                </h2>
                <p className="text-sm text-muted">{booking.requester.handle}</p>
                <Chip tone={phase === "live" ? "live" : "success"} className="self-start">
                  {phase === "live" ? "Live now" : "Confirmed"}
                </Chip>
              </div>
            </div>

            <hr className="border-line" />

            <div className="flex flex-col gap-3.5">
              <DetailRow icon={<CallTypeIcon type={booking.type} />} label="Call">
                <p className="text-base font-semibold text-ink">
                  {callTypeLabel(booking.type)} call · {booking.durationMin} min
                </p>
              </DetailRow>
              <DetailRow icon={<CalendarIcon />} label="When">
                <p className="text-base font-semibold text-ink">
                  {formatDay(booking.startAt)} · {formatTimeRange(booking.startAt, booking.endAt)}{" "}
                  IST
                </p>
              </DetailRow>
              <DetailRow icon={<WalletIcon />} label="Payment">
                <p className="text-base font-semibold text-ink">{formatINR(booking.priceInr)}</p>
                <p className="text-xs leading-[17px] text-subtle">
                  Paid out to your wallet after the call.
                </p>
              </DetailRow>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-line px-6 py-4 sm:px-7">
            <Button
              variant="danger-outline"
              disabled={phase === "live"}
              onClick={() => onCancel(booking)}
            >
              Cancel call
            </Button>
            {canJoin && (
              <Button asChild variant={phase === "live" ? "danger" : "primary"}>
                <Link href={`/dashboard/bookings/call/${booking.id}`}>
                  {phase === "live" ? "Join now" : "Join call"}
                </Link>
              </Button>
            )}
          </div>
        </SheetContent>
      )}
    </Sheet>
  );
}
