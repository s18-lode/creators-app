import { describe, expect, it } from "vitest";

import {
  hasSameHours,
  suggestNextRange,
  validateAvailability,
  validateRange,
} from "./availability";
import { RECOMMENDED_RULES, WEEKDAYS } from "@/types/domain";
import type { Availability, DayHours } from "@/types/domain";

function weekOf(hours: DayHours): Availability {
  return {
    timezone: "Asia/Kolkata",
    weekly: Object.fromEntries(
      WEEKDAYS.map((day) => [day, structuredClone(hours)]),
    ) as Availability["weekly"],
    unavailable: [],
    rules: RECOMMENDED_RULES,
  };
}

describe("validateRange", () => {
  it("accepts a normal slot", () => {
    expect(validateRange({ start: "10:00", end: "11:00" }, [])).toBeNull();
  });

  it("rejects an end before the start", () => {
    expect(validateRange({ start: "11:00", end: "10:00" }, [])).toMatch(/after start/);
  });

  it("rejects overlaps but allows touching slots", () => {
    const existing = [{ start: "10:00", end: "12:00" }];
    expect(validateRange({ start: "11:00", end: "13:00" }, existing)).toMatch(/overlaps/);
    expect(validateRange({ start: "12:00", end: "13:00" }, existing)).toBeNull();
  });

  it("allows a slot that runs until midnight", () => {
    expect(validateRange({ start: "22:00", end: "24:00" }, [])).toBeNull();
  });
});

describe("validateAvailability", () => {
  it("passes the default shape", () => {
    expect(
      validateAvailability(weekOf({ enabled: true, ranges: [{ start: "10:00", end: "13:00" }] })),
    ).toBeNull();
  });

  it("flags an enabled day with no hours", () => {
    const availability = weekOf({ enabled: false, ranges: [] });
    availability.weekly.wed = { enabled: true, ranges: [] };
    expect(validateAvailability(availability)).toBe(
      "Add a time for Wednesday or mark it unavailable.",
    );
  });
});

describe("hasSameHours", () => {
  it("ignores slot order", () => {
    const a = {
      enabled: true,
      ranges: [
        { start: "15:00", end: "18:00" },
        { start: "10:00", end: "13:00" },
      ],
    };
    const b = {
      enabled: true,
      ranges: [
        { start: "10:00", end: "13:00" },
        { start: "15:00", end: "18:00" },
      ],
    };
    expect(hasSameHours(a, b)).toBe(true);
  });

  it("treats an unavailable day as different", () => {
    const ranges = [{ start: "10:00", end: "13:00" }];
    expect(hasSameHours({ enabled: true, ranges }, { enabled: false, ranges })).toBe(false);
  });
});

describe("suggestNextRange", () => {
  it("defaults to 10–11 AM on an empty day", () => {
    expect(suggestNextRange([])).toEqual({ start: "10:00", end: "11:00" });
  });

  it("leaves an hour after the last slot and never passes midnight", () => {
    expect(suggestNextRange([{ start: "10:00", end: "13:00" }])).toEqual({
      start: "14:00",
      end: "15:00",
    });
    expect(suggestNextRange([{ start: "20:00", end: "23:30" }])).toEqual({
      start: "22:00",
      end: "23:00",
    });
  });
});
