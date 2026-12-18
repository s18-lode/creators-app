"use client";

import { useState } from "react";
import { CheckIcon, InfoIcon, PlusIcon, TrashIcon, XIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/form-field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { suggestNextRange, validateRange, WEEKDAY_NAMES } from "@/lib/availability";
import { formatClockRange } from "@/lib/format";
import { WEEKDAYS } from "@/types/domain";
import type { TimeRange, Weekday } from "@/types/domain";

import { useAvailabilityEditor } from "../store";
import { CopyHoursPopover } from "./copy-hours-popover";
import { TimeRangeFields } from "./time-range-fields";

export function WeeklyHours() {
  const weekly = useAvailabilityEditor((state) => state.draft?.weekly);
  if (!weekly) return null;

  return (
    <section
      aria-labelledby="weekly-hours"
      className="flex flex-col gap-[18px] rounded-card border border-line p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="weekly-hours" className="text-lg font-semibold text-ink">
          Weekly hours
        </h2>
        <p className="text-sm text-muted">
          Set when you&apos;re free. Fans and brands book from these hours — you approve every
          request.
        </p>
      </div>

      <ul className="flex flex-col">
        {WEEKDAYS.map((day) => (
          <DayRow key={day} day={day} />
        ))}
      </ul>

      <p className="flex gap-2 rounded-btn bg-surface-warm px-3.5 py-3 text-xs leading-[17px] text-muted">
        <InfoIcon className="mt-px size-3.5 shrink-0" aria-hidden />
        Changes only apply to new bookings — calls already booked won&apos;t move. Unanswered
        requests expire after 48h, or 2h before the call.
      </p>
    </section>
  );
}

function DayRow({ day }: { day: Weekday }) {
  const weekly = useAvailabilityEditor((state) => state.draft!.weekly);
  const toggleDay = useAvailabilityEditor((state) => state.toggleDay);
  const addRange = useAvailabilityEditor((state) => state.addRange);
  const copyDay = useAvailabilityEditor((state) => state.copyDay);

  const hours = weekly[day];
  const [newRange, setNewRange] = useState<TimeRange | null>(null);
  const newRangeError = newRange && validateRange(newRange, hours.ranges);

  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-divider p-3 last:border-0 max-sm:px-0">
      <label className="flex h-[31px] w-[120px] shrink-0 cursor-pointer items-center gap-3 text-base font-medium text-ink">
        <Checkbox
          checked={hours.enabled}
          onCheckedChange={(checked) => toggleDay(day, checked === true)}
        />
        {WEEKDAY_NAMES[day]}
      </label>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {hours.enabled ? (
            hours.ranges.map((range, index) => (
              <TimeChip key={`${range.start}-${range.end}`} day={day} index={index} range={range} />
            ))
          ) : (
            <span className="flex h-[31px] items-center text-sm text-placeholder">Unavailable</span>
          )}

          {hours.enabled && !newRange && (
            <button
              type="button"
              onClick={() => setNewRange(suggestNextRange(hours.ranges))}
              aria-label={`Add hours on ${WEEKDAY_NAMES[day]}`}
              className="flex size-[30px] items-center justify-center rounded-lg border border-line-strong text-ink-soft hover:bg-surface-muted"
            >
              <PlusIcon className="size-3.5" />
            </button>
          )}
        </div>

        {newRange && (
          <div className="flex flex-col gap-1.5 self-start rounded-[10px] bg-surface-warm p-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <TimeRangeFields idPrefix={`new-${day}`} value={newRange} onChange={setNewRange} />
              <Button
                size="icon"
                className="size-7 rounded-lg"
                aria-label="Add these hours"
                disabled={Boolean(newRangeError)}
                onClick={() => {
                  addRange(day, newRange);
                  setNewRange(null);
                }}
              >
                <CheckIcon weight="bold" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="size-7 rounded-lg"
                aria-label="Cancel"
                onClick={() => setNewRange(null)}
              >
                <XIcon />
              </Button>
            </div>
            {newRangeError && <FieldError>{newRangeError}</FieldError>}
          </div>
        )}
      </div>

      <div className="flex h-[31px] items-center">
        <CopyHoursPopover from={day} weekly={weekly} onCopy={(to) => copyDay(day, to)} />
      </div>
    </li>
  );
}

/** One slot. Clicking it opens a small editor to change or remove it. */
function TimeChip({ day, index, range }: { day: Weekday; index: number; range: TimeRange }) {
  // Pick the stable array and filter in render — a filtering selector returns a new array every time and loops.
  const dayRanges = useAvailabilityEditor((state) => state.draft!.weekly[day].ranges);
  const updateRange = useAvailabilityEditor((state) => state.updateRange);
  const removeRange = useAvailabilityEditor((state) => state.removeRange);

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(range);
  const error = validateRange(
    value,
    dayRanges.filter((_, i) => i !== index),
  );
  const label = formatClockRange(range.start, range.end);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setValue(range);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${WEEKDAY_NAMES[day]}, ${label}. Edit`}
          className="hover:bg-soft rounded-lg border border-line-strong bg-white px-3 py-[7px] text-sm font-medium text-ink data-[state=open]:border-ink"
        >
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-auto flex-col gap-3">
        <p className="text-sm font-semibold text-ink">Edit hours</p>
        <TimeRangeFields idPrefix={`edit-${day}-${index}`} value={value} onChange={setValue} />
        {error && <FieldError>{error}</FieldError>}
        <div className="flex justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger/10"
            onClick={() => {
              removeRange(day, index);
              setOpen(false);
            }}
          >
            <TrashIcon /> Remove
          </Button>
          <Button
            size="sm"
            disabled={Boolean(error)}
            onClick={() => {
              updateRange(day, index, value);
              setOpen(false);
            }}
          >
            Update
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
