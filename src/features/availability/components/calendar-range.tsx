"use client";

import { useState } from "react";
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

/** Inclusive range of "yyyy-MM-dd" keys. Strings keep comparisons simple and timezone-free. */
export type DateRange = { from: string; to: string };

export const toDateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const fromDateKey = (key: string) => new Date(`${key}T00:00`);
export const shiftDateKey = (key: string, days: number) =>
  toDateKey(addDays(fromDateKey(key), days));
export const countDays = ({ from, to }: DateRange) =>
  differenceInCalendarDays(fromDateKey(to), fromDateKey(from)) + 1;

const WEEKDAY_INITIALS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

type CalendarRangeProps = {
  value: DateRange | null;
  onChange: (range: DateRange) => void;
  today: Date;
  /** Days that are already blocked — shown struck through. */
  blocked?: DateRange[];
};

// First click picks the start, second click the end (in either order).
export function CalendarRange({ value, onChange, today, blocked = [] }: CalendarRangeProps) {
  const [month, setMonth] = useState(() => startOfMonth(value ? fromDateKey(value.from) : today));
  const [pickingEnd, setPickingEnd] = useState<string | null>(null);
  const todayKey = toDateKey(today);

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  function pick(key: string) {
    if (!pickingEnd) {
      setPickingEnd(key);
      onChange({ from: key, to: key });
      return;
    }
    onChange(key < pickingEnd ? { from: key, to: pickingEnd } : { from: pickingEnd, to: key });
    setPickingEnd(null);
  }

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          disabled={month <= startOfMonth(today)}
          aria-label="Previous month"
          className="rounded-lg p-1.5 text-ink-soft hover:bg-surface-muted disabled:opacity-30"
        >
          <CaretLeftIcon className="size-4" />
        </button>
        <p className="text-base font-semibold text-ink" aria-live="polite">
          {format(month, "MMMM yyyy")}
        </p>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          aria-label="Next month"
          className="rounded-lg p-1.5 text-ink-soft hover:bg-surface-muted"
        >
          <CaretRightIcon className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAY_INITIALS.map((initial) => (
          <span key={initial} className="pb-1 text-2xs font-medium text-subtle">
            {initial}
          </span>
        ))}
        {days.map((day) => {
          const key = toDateKey(day);
          const outsideMonth = !isSameMonth(day, month);
          const past = key < todayKey;
          const isBlocked = blocked.some((range) => key >= range.from && key <= range.to);
          const inRange = Boolean(value && key >= value.from && key <= value.to);
          const isEdge = value?.from === key || value?.to === key;

          return (
            <button
              key={key}
              type="button"
              disabled={past || outsideMonth}
              onClick={() => pick(key)}
              aria-pressed={inRange}
              aria-label={format(day, "EEEE, d MMMM")}
              className={cn(
                "flex h-9 items-center justify-center text-sm text-ink transition-colors",
                outsideMonth && "invisible",
                past && "text-disabled",
                !past && !inRange && "rounded-lg hover:bg-surface-muted",
                isBlocked && !inRange && "text-subtle line-through",
                inRange && !isEdge && "bg-surface-warm font-medium",
                isEdge && "rounded-lg bg-ink font-semibold text-white",
                key === todayKey && !inRange && "font-semibold underline underline-offset-4",
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>

      {pickingEnd && (
        <p className="mt-2 text-center text-xs text-muted">
          Now pick the last day — or the same day again.
        </p>
      )}
    </div>
  );
}
