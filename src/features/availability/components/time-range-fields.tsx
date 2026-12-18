"use client";

import { Select } from "@/components/ui/select";
import { halfHourSlots, toMinutes } from "@/lib/availability";
import { formatClock } from "@/lib/format";
import type { TimeRange } from "@/types/domain";

const START_TIMES = halfHourSlots();
const END_TIMES = halfHourSlots(true).slice(1); // 12:30 AM … midnight

type TimeRangeFieldsProps = {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
  idPrefix: string;
};

export function TimeRangeFields({ value, onChange, idPrefix }: TimeRangeFieldsProps) {
  function changeStart(start: string) {
    // Moving the start past the end would make an invalid slot, so push the end along.
    const end =
      toMinutes(value.end) > toMinutes(start)
        ? value.end
        : (END_TIMES.find((time) => toMinutes(time) > toMinutes(start)) ?? "24:00");
    onChange({ start, end });
  }

  return (
    <div className="flex items-center gap-1.5">
      <label className="sr-only" htmlFor={`${idPrefix}-start`}>
        Start time
      </label>
      <Select
        id={`${idPrefix}-start`}
        variant="outline"
        className="w-[112px] [&_select]:h-[34px] [&_select]:py-0 [&_select]:text-sm"
        value={value.start}
        onChange={(event) => changeStart(event.target.value)}
      >
        {START_TIMES.map((time) => (
          <option key={time} value={time}>
            {formatClock(time)}
          </option>
        ))}
      </Select>
      <span className="text-sm text-subtle" aria-hidden>
        –
      </span>
      <label className="sr-only" htmlFor={`${idPrefix}-end`}>
        End time
      </label>
      <Select
        id={`${idPrefix}-end`}
        variant="outline"
        className="w-[112px] [&_select]:h-[34px] [&_select]:py-0 [&_select]:text-sm"
        value={value.end}
        onChange={(event) => onChange({ ...value, end: event.target.value })}
      >
        {END_TIMES.map((time) => (
          <option key={time} value={time}>
            {formatClock(time)}
          </option>
        ))}
      </Select>
    </div>
  );
}
