"use client";

import { useState } from "react";
import { InfoIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { hasSameHours, WEEKDAY_NAMES } from "@/lib/availability";
import { formatClockRange } from "@/lib/format";
import { cn } from "@/lib/utils";
import { WEEKDAYS } from "@/types/domain";
import type { DayHours, Weekday } from "@/types/domain";

/** ["mon", "wed", "fri"] → "Mon, Wed and Fri" */
function listDays(days: Weekday[]) {
  const names = days.map((day) => WEEKDAY_NAMES[day].slice(0, 3));
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

function copyLabel(selected: Weekday[]) {
  if (selected.length === 0) return "Copy";
  if (selected.length === 1) return `Copy to ${WEEKDAY_NAMES[selected[0]!]}`;
  return `Copy to ${selected.length} days`;
}

type CopyHoursPopoverProps = {
  from: Weekday;
  weekly: Record<Weekday, DayHours>;
  onCopy: (to: Weekday[]) => void;
};

// Days that already have exactly these hours are disabled ("Same hours"),
// so copying never looks like it did nothing.
export function CopyHoursPopover({ from, weekly, onCopy }: CopyHoursPopoverProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Weekday[]>([]);

  const source = weekly[from];
  const otherDays = WEEKDAYS.filter((day) => day !== from);
  const sameDays = otherDays.filter((day) => hasSameHours(weekly[day], source));
  const sourceLabel = source.ranges.map((r) => formatClockRange(r.start, r.end)).join(", ");

  function toggle(day: Weekday, checked: boolean) {
    setSelected((current) => (checked ? [...current, day] : current.filter((d) => d !== day)));
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setSelected([]);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={!source.enabled}
          className="rounded px-1.5 py-1 text-xs text-subtle hover:bg-surface-muted hover:text-ink disabled:invisible"
        >
          Copy
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-semibold text-ink">
            Copy {WEEKDAY_NAMES[from]}&apos;s hours to
          </p>
          <p className="text-xs text-muted">{sourceLabel}</p>
        </div>

        <ul className="-mx-1 flex flex-col">
          {otherDays.map((day) => {
            const same = sameDays.includes(day);
            return (
              <li key={day}>
                <label
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-1 py-[7px] text-sm",
                    same ? "text-disabled" : "cursor-pointer text-ink hover:bg-surface-muted",
                  )}
                >
                  <Checkbox
                    size="sm"
                    disabled={same}
                    checked={selected.includes(day)}
                    onCheckedChange={(checked) => toggle(day, checked === true)}
                  />
                  {WEEKDAY_NAMES[day]}
                  {same && <span className="ml-auto text-2xs text-subtle">Same hours</span>}
                </label>
              </li>
            );
          })}
        </ul>

        {sameDays.length > 0 && (
          <p className="flex gap-1.5 rounded-lg bg-surface-warm px-2.5 py-2 text-2xs text-muted">
            <InfoIcon className="mt-px size-3 shrink-0" aria-hidden />
            {listDays(sameDays)} already {sameDays.length > 1 ? "have" : "has"} these hours.
          </p>
        )}

        <Button
          size="sm"
          block
          disabled={selected.length === 0}
          onClick={() => {
            onCopy(selected);
            setOpen(false);
          }}
        >
          {copyLabel(selected)}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
