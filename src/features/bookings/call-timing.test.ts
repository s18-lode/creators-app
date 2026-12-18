import { describe, expect, it } from "vitest";

import { formatTimeLeft, getCallPhase, minutesLeftToRespond } from "./call-timing";

const call = { startAt: "2026-10-08T10:30:00Z", endAt: "2026-10-08T11:00:00Z" };
const at = (iso: string) => new Date(iso);

describe("getCallPhase", () => {
  it.each([
    ["2026-10-08T10:00:00Z", "scheduled"],
    ["2026-10-08T10:20:00Z", "joinable"], // exactly 10 minutes before
    ["2026-10-08T10:30:00Z", "live"],
    ["2026-10-08T10:59:59Z", "live"],
    ["2026-10-08T11:00:00Z", "ended"],
  ])("at %s it's %s", (now, phase) => {
    expect(getCallPhase(call, at(now))).toBe(phase);
  });
});

describe("minutesLeftToRespond", () => {
  it("uses the 48h expiry when the call is far away", () => {
    const request = { startAt: "2026-10-12T10:00:00Z", expiresAt: "2026-10-09T10:00:00Z" };
    expect(minutesLeftToRespond(request, at("2026-10-08T10:00:00Z"))).toBe(24 * 60);
  });

  it("cuts off 2h before the call when that comes first", () => {
    const request = { startAt: "2026-10-08T15:00:00Z", expiresAt: "2026-10-10T10:00:00Z" };
    expect(minutesLeftToRespond(request, at("2026-10-08T10:00:00Z"))).toBe(3 * 60);
  });
});

describe("formatTimeLeft", () => {
  it("shows hours above an hour and minutes below", () => {
    expect(formatTimeLeft(1320)).toBe("22h");
    expect(formatTimeLeft(45.8)).toBe("45m");
    expect(formatTimeLeft(-3)).toBe("0m");
  });
});
