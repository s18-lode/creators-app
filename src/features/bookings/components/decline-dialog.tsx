"use client";

import { useState } from "react";
import { WalletIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";
import { DECLINE_MESSAGE_MAX } from "@/lib/constants";
import { formatDay, formatINR, formatTime } from "@/lib/format";
import { cn, firstName } from "@/lib/utils";
import type { DeclinePayload } from "@/types/domain";

import type { PendingRequest } from "../types";
import { callTypeLabel } from "./call-meta";

const REASONS: { value: DeclinePayload["reason"]; label: string }[] = [
  { value: "not_available", label: "I’m not available then" },
  { value: "not_offered", label: "Not something I offer" },
  { value: "fully_booked", label: "Fully booked this week" },
  { value: "other", label: "Other" },
];

type DeclineDialogProps = {
  request: PendingRequest | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: DeclinePayload) => void;
};

export function DeclineDialog({ request, submitting, onClose, onSubmit }: DeclineDialogProps) {
  return (
    <Dialog open={Boolean(request)} onOpenChange={(open) => !open && !submitting && onClose()}>
      {/* keyed so every request starts with a fresh form */}
      {request && (
        <DeclineForm
          key={request.id}
          request={request}
          submitting={submitting}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}

function DeclineForm({
  request,
  submitting,
  onClose,
  onSubmit,
}: Omit<DeclineDialogProps, "request"> & { request: PendingRequest }) {
  const [reason, setReason] = useState<DeclinePayload["reason"]>("not_available");
  const [message, setMessage] = useState("");
  const [sendBookingLink, setSendBookingLink] = useState(true);

  const name = firstName(request.requester.name);
  const tooLong = message.length > DECLINE_MESSAGE_MAX;
  const needsMessage = reason === "other" && !message.trim();

  return (
    <DialogContent>
      <DialogHeader
        title={`Decline ${name}’s request?`}
        titleClassName="text-[19px] leading-[25px]"
        description={`${formatDay(request.startAt)} · ${formatTime(request.startAt)} · ${callTypeLabel(request.type)} · ${request.durationMin} min · ${formatINR(request.priceInr)}`}
      />

      <form
        className="flex flex-col gap-[18px]"
        onSubmit={(event) => {
          event.preventDefault();
          if (tooLong || needsMessage) return;
          onSubmit({ reason, message: message.trim() || undefined, sendBookingLink });
        }}
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold text-ink-soft">Reason</legend>
          <div role="radiogroup" className="flex flex-wrap gap-2">
            {REASONS.map((option) => {
              const selected = option.value === reason;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setReason(option.value)}
                  className={cn(
                    "rounded-full border px-3 py-[7px] text-sm font-medium transition-colors",
                    selected
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white text-ink-soft hover:border-line-strong",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="decline-message" className="text-sm font-semibold text-ink-soft">
            Message for {name}{" "}
            <span className="font-normal text-subtle">
              {reason === "other" ? "(required)" : "(optional)"}
            </span>
          </label>
          <p className="text-xs leading-[17px] text-muted">
            {name} will see this. A short note on why helps.
          </p>
          <div className="relative">
            <Textarea
              id="decline-message"
              rows={3}
              value={message}
              invalid={tooLong}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={`e.g. “So sorry ${name}, I’m travelling that day — would love to chat another time!”`}
              className="min-h-[91px] pb-6"
            />
            <span
              className={cn(
                "absolute right-3.5 bottom-2.5 text-2xs",
                tooLong ? "text-error" : "text-subtle",
              )}
            >
              {message.length} / {DECLINE_MESSAGE_MAX}
            </span>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            size="sm"
            className="mt-px"
            checked={sendBookingLink}
            onCheckedChange={(checked) => setSendBookingLink(checked === true)}
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-base font-medium text-ink">
              Send my booking link so {name} can pick another time
            </span>
            <span className="text-xs text-muted">
              They’ll see your open times for the next 30 days.
            </span>
          </span>
        </label>

        <p className="flex items-center gap-2 rounded-btn bg-surface-muted px-3 py-2.5 text-xs leading-[17px] text-ink-soft">
          <WalletIcon className="size-3.5 shrink-0" aria-hidden />
          {name} gets {formatINR(request.priceInr)} back automatically. Declines don’t affect your
          ranking.
        </p>

        <DialogFooter>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            loading={submitting}
            disabled={tooLong || needsMessage}
          >
            Decline request
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
