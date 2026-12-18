import {
  WEEKDAYS,
  type Availability,
  type DayHours,
  type TimeRange,
  type Weekday,
} from "@/types/domain";

// Weekly-hours rules, used by the editor and by PUT /api/availability.

export const WEEKDAY_NAMES: Record<Weekday, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export function toMinutes(hhmm: string) {
  const [hours = 0, minutes = 0] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}

export function fromMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Every half hour of the day as "HH:mm". Pass `includeMidnight` for end-time pickers. */
export function halfHourSlots(includeMidnight = false) {
  const slots = Array.from({ length: 48 }, (_, i) => fromMinutes(i * 30));
  return includeMidnight ? [...slots, "24:00"] : slots;
}

export function sortRanges(ranges: TimeRange[]) {
  return [...ranges].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

/** Returns why a slot is invalid next to the day's other slots, or null if it's fine. */
export function validateRange(range: TimeRange, otherRanges: TimeRange[]): string | null {
  const start = toMinutes(range.start);
  const end = toMinutes(range.end);

  if (end <= start) return "End time must be after start time.";
  if (end - start < 15) return "A slot must be at least 15 minutes long.";

  const overlaps = otherRanges.some(
    (other) => start < toMinutes(other.end) && end > toMinutes(other.start),
  );
  if (overlaps) return "This overlaps another time on the same day.";

  return null;
}

export function validateAvailability(availability: Availability): string | null {
  for (const day of WEEKDAYS) {
    const hours = availability.weekly[day];
    if (!hours) return `Missing hours for ${WEEKDAY_NAMES[day]}.`;
    if (hours.enabled && hours.ranges.length === 0) {
      return `Add a time for ${WEEKDAY_NAMES[day]} or mark it unavailable.`;
    }

    const ranges = sortRanges(hours.ranges);
    for (const [index, range] of ranges.entries()) {
      const error = validateRange(
        range,
        ranges.filter((_, i) => i !== index),
      );
      if (error) return `${WEEKDAY_NAMES[day]}: ${error}`;
    }
  }

  if (availability.unavailable.some((period) => period.from > period.to)) {
    return "Time off ends before it starts.";
  }

  return null;
}

export function hasSameHours(a: DayHours, b: DayHours) {
  if (a.enabled !== b.enabled) return false;
  const left = sortRanges(a.ranges);
  const right = sortRanges(b.ranges);
  return (
    left.length === right.length &&
    left.every((range, i) => range.start === right[i]!.start && range.end === right[i]!.end)
  );
}

// Key order is stable (we always build these objects the same way), so a JSON compare is enough.
export function isSameAvailability(a: Availability, b: Availability) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** A free slot for the "+" button: an hour after the day's last slot, or 10–11 AM. */
export function suggestNextRange(ranges: TimeRange[]): TimeRange {
  const last = sortRanges(ranges).at(-1);
  const start = last ? Math.min(toMinutes(last.end) + 60, 22 * 60) : 10 * 60;
  return { start: fromMinutes(start), end: fromMinutes(Math.min(start + 60, 24 * 60)) };
}
