import { describe, expect, it } from "vitest";

import {
  formatClock,
  formatClockRange,
  formatDuration,
  formatINR,
  formatTimeRange,
} from "./format";

describe("formatINR", () => {
  it("uses Indian digit grouping and no paise", () => {
    expect(formatINR(1500)).toBe("₹1,500");
    expect(formatINR(150000)).toBe("₹1,50,000");
  });
});

describe("formatClock", () => {
  it.each([
    ["00:00", "12:00 AM"],
    ["09:30", "9:30 AM"],
    ["12:00", "12:00 PM"],
    ["13:30", "1:30 PM"],
    ["24:00", "12:00 AM"], // end-of-day slot
  ])("%s → %s", (input, expected) => {
    expect(formatClock(input)).toBe(expected);
  });
});

describe("formatClockRange / formatTimeRange", () => {
  it("drops the first AM/PM when both ends share it", () => {
    expect(formatClockRange("15:00", "18:00")).toBe("3:00 – 6:00 PM");
  });

  it("keeps both when the range crosses noon", () => {
    expect(formatClockRange("10:00", "13:00")).toBe("10:00 AM – 1:00 PM");
  });

  it("formats ISO times in IST", () => {
    expect(formatTimeRange("2026-10-08T10:30:00Z", "2026-10-08T11:00:00Z")).toBe("4:00 – 4:30 PM");
  });
});

describe("formatDuration", () => {
  it.each([
    [8, "8 min"],
    [60, "1h"],
    [135, "2h 15m"],
    [-5, "0 min"],
  ])("%i → %s", (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });
});
