import { create } from "zustand";

import { isSameAvailability, sortRanges } from "@/lib/availability";
import { RECOMMENDED_RULES } from "@/types/domain";
import type { Availability, BookingRules, TimeOff, TimeRange, Weekday } from "@/types/domain";

// Editor state for the Availability tab.
//
// `saved` is what the server last confirmed and `draft` is what's on screen.
// "Unsaved changes" is just draft !== saved, so there's no extra dirty flag to keep in sync.

const DEFAULT_RANGE: TimeRange = { start: "10:00", end: "13:00" };

type AvailabilityEditor = {
  saved: Availability | null;
  draft: Availability | null;

  load: (availability: Availability) => void;
  discard: () => void;

  setTimezone: (timezone: string) => void;
  toggleDay: (day: Weekday, enabled: boolean) => void;
  addRange: (day: Weekday, range: TimeRange) => void;
  updateRange: (day: Weekday, index: number, range: TimeRange) => void;
  removeRange: (day: Weekday, index: number) => void;
  copyDay: (from: Weekday, to: Weekday[]) => void;
  setRules: (rules: Partial<BookingRules>) => void;
  resetRules: () => void;
  addTimeOff: (period: TimeOff) => void;
  removeTimeOff: (id: string) => void;
};

export const useAvailabilityEditor = create<AvailabilityEditor>((set, get) => {
  // Every edit works on a copy so React sees a new object.
  function edit(change: (draft: Availability) => void) {
    const current = get().draft;
    if (!current) return;
    const next = structuredClone(current);
    change(next);
    set({ draft: next });
  }

  return {
    saved: null,
    draft: null,

    load: (availability) =>
      set({ saved: structuredClone(availability), draft: structuredClone(availability) }),
    discard: () => set(({ saved }) => ({ draft: saved && structuredClone(saved) })),

    setTimezone: (timezone) => edit((draft) => void (draft.timezone = timezone)),

    toggleDay: (day, enabled) =>
      edit(({ weekly }) => {
        weekly[day].enabled = enabled;
        if (enabled && weekly[day].ranges.length === 0) weekly[day].ranges = [{ ...DEFAULT_RANGE }];
      }),

    addRange: (day, range) =>
      edit(({ weekly }) => {
        weekly[day].ranges = sortRanges([...weekly[day].ranges, range]);
        weekly[day].enabled = true;
      }),

    updateRange: (day, index, range) =>
      edit(({ weekly }) => {
        weekly[day].ranges = sortRanges(
          weekly[day].ranges.map((r, i) => (i === index ? range : r)),
        );
      }),

    removeRange: (day, index) =>
      edit(({ weekly }) => {
        weekly[day].ranges = weekly[day].ranges.filter((_, i) => i !== index);
        // A day with no hours left is "Unavailable", not an empty enabled day.
        if (weekly[day].ranges.length === 0) weekly[day].enabled = false;
      }),

    copyDay: (from, to) =>
      edit(({ weekly }) => {
        for (const day of to) weekly[day] = structuredClone(weekly[from]);
      }),

    setRules: (rules) => edit((draft) => void Object.assign(draft.rules, rules)),
    resetRules: () => edit((draft) => void (draft.rules = { ...RECOMMENDED_RULES })),

    addTimeOff: (period) =>
      edit((draft) => {
        draft.unavailable = [...draft.unavailable, period].sort((a, b) =>
          a.from.localeCompare(b.from),
        );
      }),
    removeTimeOff: (id) =>
      edit((draft) => void (draft.unavailable = draft.unavailable.filter((p) => p.id !== id))),
  };
});

export function useAvailabilityDirty() {
  return useAvailabilityEditor(({ saved, draft }) =>
    Boolean(saved && draft && !isSameAvailability(saved, draft)),
  );
}
