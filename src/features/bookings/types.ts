import type { Booking, BookingStats, CallRequest } from "@/types/domain";

/** A pending request plus how many other pending requests want the same slot. */
export type PendingRequest = CallRequest & { competing: number };

export type BookingsOverview = {
  setupComplete: boolean;
  bookingLink: string;
  stats: BookingStats;
  requests: PendingRequest[];
  upcoming: Booking[];
  past: Booking[];
};
