import { REQUEST_CUTOFF_HOURS } from "@/lib/constants";
import type { Booking, BookingStats, CallRequest } from "@/types/domain";

import { db } from "./db";

type Timed = { startAt: string; endAt: string };

const HOUR = 60 * 60 * 1000;

export const overlaps = (a: Timed, b: Timed) =>
  Date.parse(a.startAt) < Date.parse(b.endAt) && Date.parse(a.endAt) > Date.parse(b.startAt);

/** Pending requests past their deadline become expired. Run before reading requests. */
export function expireStaleRequests(now = Date.now()) {
  for (const request of db.requests) {
    if (request.status !== "pending") continue;
    const cutoff = Date.parse(request.startAt) - REQUEST_CUTOFF_HOURS * HOUR;
    if (now >= Date.parse(request.expiresAt) || now >= cutoff) request.status = "expired";
  }
}

export function competingRequests(request: CallRequest) {
  return db.requests.filter(
    (other) => other.id !== request.id && other.status === "pending" && overlaps(other, request),
  );
}

/**
 * Accepting a request books the slot. Anyone else who asked for the same time
 * is declined (and refunded) automatically: first accepted wins.
 */
export function acceptRequest(request: CallRequest) {
  const autoDeclined = competingRequests(request);
  for (const other of autoDeclined) {
    other.status = "declined";
    other.declineReason = "slot_taken";
  }

  request.status = "accepted";
  const booking: Booking = {
    id: `bk_${request.id}`,
    requester: request.requester,
    type: request.type,
    durationMin: request.durationMin,
    startAt: request.startAt,
    endAt: request.endAt,
    priceInr: request.priceInr,
    status: "upcoming",
  };
  db.bookings.push(booking);

  return { booking, autoDeclined };
}

export function listBookings(now = Date.now()) {
  const byStart = (a: Booking, b: Booking) => Date.parse(a.startAt) - Date.parse(b.startAt);
  const isUpcoming = (b: Booking) => b.status === "upcoming" && Date.parse(b.endAt) > now;

  return {
    upcoming: db.bookings.filter(isUpcoming).sort(byStart),
    past: db.bookings.filter((b) => !isUpcoming(b)).sort((a, b) => byStart(b, a)),
  };
}

// Headline numbers. The base values match the mockups; real calls are added on top.
export function getStats(): BookingStats {
  const confirmed = db.bookings.filter((b) => b.status !== "cancelled");
  const completed = db.bookings.filter((b) => b.status === "completed");
  const countOf = (type: Booking["type"]) => confirmed.filter((b) => b.type === type).length;

  return {
    liveStreams: 1000,
    videoCalls: 996 + countOf("video"),
    audioCalls: 998 + countOf("voice"),
    totalBookings: 994 + confirmed.length,
    weeklyChange: 12,
    earnedThisMonth: 8500 + completed.reduce((sum, b) => sum + b.priceInr, 0),
    earnedChangePct: 18,
  };
}
