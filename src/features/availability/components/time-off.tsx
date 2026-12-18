"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CalendarXIcon, WarningIcon, XIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useBookings } from "@/features/bookings/queries";
import { formatDay, formatTimeRange } from "@/lib/format";
import { pluralize } from "@/lib/utils";
import type { TimeOff } from "@/types/domain";

import { useAvailabilityEditor } from "../store";
import { CalendarRange, countDays, fromDateKey, toDateKey, type DateRange } from "./calendar-range";

/** Date tile text: "OCT" + "15–18", or "OCT–NOV" + "30–2" when it crosses a month. */
function tileLabel({ from, to }: TimeOff) {
  const start = fromDateKey(from);
  const end = fromDateKey(to);
  const month = format(start, "MMM").toUpperCase();
  if (from === to) return { month, days: format(start, "d") };
  const days = `${format(start, "d")}–${format(end, "d")}`;
  return start.getMonth() === end.getMonth()
    ? { month, days }
    : { month: `${month}–${format(end, "MMM").toUpperCase()}`, days };
}

function rangeLabel(range: DateRange) {
  const from = formatDay(fromDateKey(range.from));
  return range.from === range.to ? from : `${from} – ${formatDay(fromDateKey(range.to))}`;
}

// The card is titled "Unavailable days" in the design; in code it's "time off" so it
// doesn't get confused with a weekday that's switched off in Weekly hours.
export function TimeOffCard() {
  const periods = useAvailabilityEditor((state) => state.draft?.unavailable);
  const removeTimeOff = useAvailabilityEditor((state) => state.removeTimeOff);
  const [adding, setAdding] = useState(false);
  if (!periods) return null;

  return (
    <section
      aria-labelledby="time-off"
      className="flex flex-col gap-3.5 rounded-card border border-line p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="time-off" className="text-md font-semibold text-ink">
          Unavailable days
        </h2>
        <p className="text-xs leading-[17px] text-muted">No one can book you on these days.</p>
      </div>

      {periods.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {periods.map((period) => {
            const { month, days } = tileLabel(period);
            return (
              <li
                key={period.id}
                className="flex items-center gap-3 rounded-[10px] bg-surface-warm p-2.5"
              >
                <div className="flex w-[52px] shrink-0 flex-col items-center rounded-lg bg-white py-1.5">
                  <span className="text-[9px] leading-3 font-semibold tracking-[0.4px] text-muted">
                    {month}
                  </span>
                  <span className="text-sm font-semibold text-ink">{days}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {period.note || "Unavailable"}
                  </p>
                  <p className="text-2xs text-muted">
                    All day · {pluralize(countDays(period), "day")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeTimeOff(period.id)}
                  aria-label={`Remove ${period.note ?? rangeLabel(period)}`}
                  className="rounded p-1 text-subtle hover:bg-white hover:text-ink"
                >
                  <XIcon className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-placeholder">No days blocked yet.</p>
      )}

      <Button variant="secondary" size="sm" block onClick={() => setAdding(true)}>
        <CalendarXIcon /> Add unavailable days
      </Button>

      <Dialog open={adding} onOpenChange={setAdding}>
        {adding && <AddTimeOffForm existing={periods} onDone={() => setAdding(false)} />}
      </Dialog>
    </section>
  );
}

function AddTimeOffForm({ existing, onDone }: { existing: TimeOff[]; onDone: () => void }) {
  const addTimeOff = useAvailabilityEditor((state) => state.addTimeOff);
  const { data: bookings } = useBookings();
  const [today] = useState(() => new Date());
  const [range, setRange] = useState<DateRange | null>(null);
  const [note, setNote] = useState("");

  // Calls already booked inside the picked days. They aren't cancelled — just flagged.
  const clashes = range
    ? (bookings?.upcoming ?? []).filter((booking) => {
        const key = toDateKey(new Date(booking.startAt));
        return key >= range.from && key <= range.to;
      })
    : [];

  return (
    <DialogContent>
      <DialogHeader
        title="Add unavailable days"
        description="Pick the days you're away. No one can book you on these days."
      />

      <div className="rounded-card border border-line p-4">
        <CalendarRange value={range} onChange={setRange} today={today} blocked={existing} />
      </div>

      {range && (
        <p className="flex items-center gap-2 rounded-btn bg-surface-warm px-3 py-2.5 text-sm font-medium text-ink">
          <CalendarXIcon className="size-4 text-muted" aria-hidden />
          {rangeLabel(range)} · {pluralize(countDays(range), "day")}
        </p>
      )}

      <FormField label="Note" htmlFor="time-off-note" hint="Optional. Only you can see this.">
        <Input
          id="time-off-note"
          value={note}
          maxLength={60}
          onChange={(event) => setNote(event.target.value)}
          placeholder="e.g. Goa shoot"
        />
      </FormField>

      {clashes.length > 0 && (
        <div
          role="status"
          className="flex flex-col gap-1.5 rounded-btn bg-warning-soft p-3.5 text-xs leading-[17px] text-warning"
        >
          <p className="flex items-center gap-1.5 font-semibold">
            <WarningIcon weight="fill" className="size-3.5" aria-hidden />
            You have {pluralize(clashes.length, "booked call")} on these days
          </p>
          <ul className="text-ink-soft">
            {clashes.map((booking) => (
              <li key={booking.id}>
                <span className="font-medium">{booking.requester.name}</span> ·{" "}
                {formatDay(booking.startAt)}, {formatTimeRange(booking.startAt, booking.endAt)}
              </li>
            ))}
          </ul>
          <p>They stay booked. If you can&apos;t make it, cancel them from Upcoming.</p>
        </div>
      )}

      <DialogFooter>
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button
          disabled={!range}
          onClick={() => {
            if (!range) return;
            addTimeOff({
              id: `off_${crypto.randomUUID().slice(0, 8)}`,
              ...range,
              note: note.trim() || undefined,
            });
            onDone();
          }}
        >
          Add unavailable days
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
