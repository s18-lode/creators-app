"use client";

import { Select } from "@/components/ui/select";
import { RECOMMENDED_RULES } from "@/types/domain";
import type { BookingRules } from "@/types/domain";

import { useAvailabilityEditor } from "../store";

const BREAK_OPTIONS = [0, 5, 10, 15, 30, 45, 60];
const NOTICE_OPTIONS = [1, 2, 4, 12, 24, 48, 72];
const BOOK_AHEAD_OPTIONS = [7, 14, 30, 60, 90];

const sameRules = (a: BookingRules, b: BookingRules) =>
  a.breakMin === b.breakMin &&
  a.noticeHours === b.noticeHours &&
  a.bookAheadDays === b.bookAheadDays;

export function BookingRulesCard() {
  const rules = useAvailabilityEditor((state) => state.draft?.rules);
  const setRules = useAvailabilityEditor((state) => state.setRules);
  const resetRules = useAvailabilityEditor((state) => state.resetRules);
  if (!rules) return null;

  const usingRecommended = sameRules(rules, RECOMMENDED_RULES);

  return (
    <section
      aria-labelledby="booking-rules"
      className="flex flex-col gap-3.5 rounded-card border border-line p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id="booking-rules" className="text-md font-semibold text-ink">
          Booking rules
        </h2>
        <p className="text-xs leading-[17px] text-muted">
          Recommended settings — most creators keep these.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <RuleRow id="rule-break" label="Break between calls">
          <Select
            id="rule-break"
            value={rules.breakMin}
            onChange={(e) => setRules({ breakMin: Number(e.target.value) })}
          >
            {BREAK_OPTIONS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes === 0 ? "No break" : `${minutes} min`}
              </option>
            ))}
          </Select>
        </RuleRow>
        <RuleRow id="rule-notice" label="Minimum notice">
          <Select
            id="rule-notice"
            value={rules.noticeHours}
            onChange={(e) => setRules({ noticeHours: Number(e.target.value) })}
          >
            {NOTICE_OPTIONS.map((hours) => (
              <option key={hours} value={hours}>
                {hours} hour{hours === 1 ? "" : "s"}
              </option>
            ))}
          </Select>
        </RuleRow>
        <RuleRow id="rule-ahead" label="Book up to">
          <Select
            id="rule-ahead"
            value={rules.bookAheadDays}
            onChange={(e) => setRules({ bookAheadDays: Number(e.target.value) })}
          >
            {BOOK_AHEAD_OPTIONS.map((days) => (
              <option key={days} value={days}>
                {days} days ahead
              </option>
            ))}
          </Select>
        </RuleRow>
      </div>

      {!usingRecommended && (
        <button
          type="button"
          onClick={resetRules}
          className="self-start text-xs font-semibold text-ink hover:underline"
        >
          Reset to recommended
        </button>
      )}
    </section>
  );
}

function RuleRow({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <label htmlFor={id} className="text-sm text-ink-soft">
        {label}
      </label>
      {children}
    </div>
  );
}
