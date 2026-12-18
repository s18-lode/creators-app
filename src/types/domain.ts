// Shapes shared by the mock API and the UI. If a real backend replaces the
// mock, these are the contracts to keep.

export type ThemeColor = "purple" | "black" | "orange" | "red";
export type ThemeFont = "inter" | "poppins" | "dm-sans" | "urbanist";

export type User = {
  id: string;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  avatarUrl?: string;
  profileComplete: boolean;
  /** False until the creator saves their availability for the first time. */
  bookingsSetup: boolean;
  theme: { color: ThemeColor; font: ThemeFont };
};

// Bookings

export type CallType = "video" | "voice";
export type RequesterKind = "fan" | "brand";

export type Requester = {
  id: string;
  name: string;
  handle: string;
  kind: RequesterKind;
  fanSince?: string;
  pastCalls: number;
};

export type RequestStatus = "pending" | "accepted" | "declined" | "expired";
export type DeclineReason =
  "not_available" | "not_offered" | "fully_booked" | "other" | "slot_taken";

export type CallRequest = {
  id: string;
  requester: Requester;
  type: CallType;
  durationMin: number;
  startAt: string;
  endAt: string;
  priceInr: number;
  message?: string;
  expiresAt: string;
  status: RequestStatus;
  declineReason?: DeclineReason;
};

export type BookingStatus = "upcoming" | "completed" | "cancelled";

export type Booking = {
  id: string;
  requester: Requester;
  type: CallType;
  durationMin: number;
  startAt: string;
  endAt: string;
  priceInr: number;
  status: BookingStatus;
};

export type DeclinePayload = {
  reason: Exclude<DeclineReason, "slot_taken">;
  message?: string;
  sendBookingLink: boolean;
};

export type BookingStats = {
  liveStreams: number;
  videoCalls: number;
  audioCalls: number;
  totalBookings: number;
  weeklyChange: number;
  earnedThisMonth: number;
  earnedChangePct: number;
};

// Availability

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** "HH:mm" in 24h time, so plain string comparison sorts correctly. */
export type TimeRange = { start: string; end: string };

export type DayHours = { enabled: boolean; ranges: TimeRange[] };

/** Dates are "YYYY-MM-DD"; `to` is inclusive. */
export type TimeOff = { id: string; from: string; to: string; note?: string };

export type BookingRules = { breakMin: number; noticeHours: number; bookAheadDays: number };

export const RECOMMENDED_RULES: BookingRules = { breakMin: 15, noticeHours: 24, bookAheadDays: 30 };

export type Availability = {
  timezone: string;
  weekly: Record<Weekday, DayHours>;
  unavailable: TimeOff[];
  rules: BookingRules;
};

export type PriceOption = { durationMin: number; priceInr: number };

export type Pricing = Record<CallType, { enabled: boolean; options: PriceOption[] }>;
