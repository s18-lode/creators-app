import { JOIN_WINDOW_MINUTES, REQUEST_CUTOFF_HOURS } from "@/lib/constants";
import type { Booking, CallRequest } from "@/types/domain";

const MINUTE = 60_000;

/**
 * scheduled: more than 10 min away (join button disabled)
 * joinable:  within 10 min of the start
 * live:      between start and end
 * ended:     after the end
 */
export type CallPhase = "scheduled" | "joinable" | "live" | "ended";

export function getCallPhase(call: Pick<Booking, "startAt" | "endAt">, now: Date): CallPhase {
  const time = now.getTime();
  const start = Date.parse(call.startAt);

  if (time >= Date.parse(call.endAt)) return "ended";
  if (time >= start) return "live";
  if (start - time <= JOIN_WINDOW_MINUTES * MINUTE) return "joinable";
  return "scheduled";
}

export function minutesUntil(date: string | Date, now: Date) {
  return (new Date(date).getTime() - now.getTime()) / MINUTE;
}

export function joinOpensAt(startAt: string) {
  return new Date(Date.parse(startAt) - JOIN_WINDOW_MINUTES * MINUTE);
}

/** Minutes left to answer: the earlier of the request's expiry and 2h before the call. */
export function minutesLeftToRespond(
  request: Pick<CallRequest, "expiresAt" | "startAt">,
  now: Date,
) {
  const cutoff = Math.min(
    Date.parse(request.expiresAt),
    Date.parse(request.startAt) - REQUEST_CUTOFF_HOURS * 60 * MINUTE,
  );
  return (cutoff - now.getTime()) / MINUTE;
}

/** 1320 → "22h", 45 → "45m" */
export function formatTimeLeft(minutes: number) {
  const whole = Math.max(0, Math.floor(minutes));
  return whole >= 60 ? `${Math.floor(whole / 60)}h` : `${whole}m`;
}
