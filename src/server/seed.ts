import {
  RECOMMENDED_RULES,
  type Availability,
  type Booking,
  type CallRequest,
  type Pricing,
  type Requester,
} from "@/types/domain";

// Demo data, using the names and amounts from the Figma file. Times are
// relative to "now" so the dashboard always has something upcoming.

const IST_OFFSET = "+05:30"; // India has no DST, so a fixed offset is fine

/** ISO timestamp for a given wall-clock time in IST, `days` from today. */
export function istDateTime(days: number, time: string) {
  const day = new Date(Date.now() + days * 86_400_000);
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(day);
  return new Date(`${ymd}T${time}:00${IST_OFFSET}`).toISOString();
}

export const minutesFromNow = (minutes: number) =>
  new Date(Date.now() + minutes * 60_000).toISOString();
const addMinutes = (iso: string, minutes: number) =>
  new Date(Date.parse(iso) + minutes * 60_000).toISOString();

const people = {
  priya: {
    id: "p_priya",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    kind: "fan",
    fanSince: "Aug 2026",
    pastCalls: 0,
  },
  rohan: {
    id: "p_rohan",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    kind: "fan",
    fanSince: "Mar 2026",
    pastCalls: 2,
  },
  nike: { id: "p_nike", name: "Nike India", handle: "@nike", kind: "brand", pastCalls: 0 },
  kabir: {
    id: "p_kabir",
    name: "Kabir Singh",
    handle: "@kabir.s",
    kind: "fan",
    fanSince: "Jan 2026",
    pastCalls: 1,
  },
  ananya: {
    id: "p_ananya",
    name: "Ananya Rao",
    handle: "@ananya.rao",
    kind: "fan",
    fanSince: "May 2026",
    pastCalls: 0,
  },
  meera: {
    id: "p_meera",
    name: "Meera Iyer",
    handle: "@meera.iyer",
    kind: "fan",
    fanSince: "Feb 2026",
    pastCalls: 3,
  },
  mamaearth: {
    id: "p_mamaearth",
    name: "Mamaearth",
    handle: "@mamaearth",
    kind: "brand",
    pastCalls: 1,
  },
  zomato: { id: "p_zomato", name: "Zomato", handle: "@zomato", kind: "brand", pastCalls: 1 },
} satisfies Record<string, Requester>;

export const DEFAULT_NEXT_CALL_IN_MINUTES = 135; // "in 2h 15m", as in the designs

export function seedRequests(): CallRequest[] {
  const priyaStart = istDateTime(2, "16:00");
  const rohanStart = istDateTime(3, "11:00");

  return [
    {
      id: "req_priya",
      requester: people.priya,
      type: "video",
      durationMin: 30,
      startAt: priyaStart,
      endAt: addMinutes(priyaStart, 30),
      priceInr: 1500,
      message:
        "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
      expiresAt: minutesFromNow(22 * 60),
      status: "pending",
    },
    {
      id: "req_rohan",
      requester: people.rohan,
      type: "voice",
      durationMin: 15,
      startAt: rohanStart,
      endAt: addMinutes(rohanStart, 15),
      priceInr: 800,
      message: "Quick fitness Q&A, following up on your last rec.",
      expiresAt: minutesFromNow(40 * 60),
      status: "pending",
    },
    {
      // Same slot as Priya, which is what triggers the "1 other request for this time" note.
      id: "req_nike",
      requester: people.nike,
      type: "video",
      durationMin: 30,
      startAt: priyaStart,
      endAt: addMinutes(priyaStart, 30),
      priceInr: 12000,
      message: "We'd love to talk about a running-season collab.",
      expiresAt: minutesFromNow(30 * 60),
      status: "pending",
    },
  ];
}

export function seedBookings(nextCallInMinutes = DEFAULT_NEXT_CALL_IN_MINUTES): Booking[] {
  const booking = (
    id: string,
    requester: Requester,
    type: Booking["type"],
    durationMin: number,
    startAt: string,
    priceInr: number,
    status: Booking["status"] = "upcoming",
  ): Booking => ({
    id,
    requester,
    type,
    durationMin,
    startAt,
    endAt: addMinutes(startAt, durationMin),
    priceInr,
    status,
  });

  return [
    booking("bk_kabir", people.kabir, "video", 30, minutesFromNow(nextCallInMinutes), 1500),
    booking("bk_ananya", people.ananya, "voice", 15, istDateTime(2, "18:00"), 800),
    booking("bk_mamaearth", people.mamaearth, "video", 30, istDateTime(3, "14:00"), 9000),
    booking("bk_meera", people.meera, "video", 30, istDateTime(5, "12:00"), 1500),
    booking("bk_zomato", people.zomato, "video", 30, istDateTime(-3, "17:00"), 15000, "completed"),
    booking("bk_rohan_old", people.rohan, "voice", 15, istDateTime(-6, "11:30"), 800, "completed"),
  ];
}

export function defaultAvailability(): Availability {
  const slot = (start: string, end: string) => ({ start, end });
  return {
    timezone: "Asia/Kolkata",
    weekly: {
      mon: { enabled: true, ranges: [slot("10:00", "13:00"), slot("15:00", "18:00")] },
      tue: { enabled: true, ranges: [slot("10:00", "13:00"), slot("14:00", "18:00")] },
      wed: { enabled: true, ranges: [slot("10:00", "18:00")] },
      thu: { enabled: true, ranges: [slot("11:00", "13:00"), slot("14:00", "18:00")] },
      fri: { enabled: true, ranges: [slot("10:00", "16:00")] },
      sat: { enabled: true, ranges: [slot("11:00", "14:00")] },
      sun: { enabled: false, ranges: [] },
    },
    unavailable: [
      {
        id: "off_travel",
        from: istDateTime(10, "00:00").slice(0, 10),
        to: istDateTime(13, "00:00").slice(0, 10),
        note: "Travelling",
      },
    ],
    rules: { ...RECOMMENDED_RULES },
  };
}

export function defaultPricing(): Pricing {
  return {
    video: {
      enabled: true,
      options: [
        { durationMin: 15, priceInr: 800 },
        { durationMin: 30, priceInr: 1500 },
      ],
    },
    voice: {
      enabled: true,
      options: [
        { durationMin: 15, priceInr: 800 },
        { durationMin: 30, priceInr: 1200 },
      ],
    },
  };
}
