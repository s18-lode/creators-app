import type { Availability, Booking, CallRequest, Pricing, User } from "@/types/domain";

import { DEFAULT_NEXT_CALL_IN_MINUTES, minutesFromNow, seedBookings, seedRequests } from "./seed";

// In-memory store behind the mock API routes. It lives on globalThis so it
// survives hot reloads; restarting the server resets everything.
//
// Mock only: passwords are kept in plain text and every account sees the same
// call data. Swap this module for a real database before going anywhere near production.

export type StoredUser = User & { password?: string };

type Store = {
  users: Map<string, StoredUser>;
  sessions: Map<string, string>; // token -> user id
  availability: Map<string, Availability>; // user id -> availability
  pricing: Map<string, Pricing>;
  requests: CallRequest[];
  bookings: Booking[];
};

const demoCreator: StoredUser = {
  id: "u_aanya",
  email: "aanya@example.com",
  phone: "+919876543210",
  password: "Password@123",
  firstName: "Aanya",
  lastName: "Kapoor",
  username: "aanya",
  profileComplete: true,
  bookingsSetup: true,
  theme: { color: "purple", font: "inter" },
};

function createStore(): Store {
  return {
    users: new Map([[demoCreator.id, { ...demoCreator }]]),
    sessions: new Map(),
    availability: new Map(),
    pricing: new Map(),
    requests: seedRequests(),
    bookings: seedBookings(),
  };
}

const globalStore = globalThis as unknown as { __creatorsStore?: Store };
export const db = (globalStore.__creatorsStore ??= createStore());

export function findUserBy(predicate: (user: StoredUser) => boolean) {
  return [...db.users.values()].find(predicate);
}

export function createUser(fields: Partial<StoredUser>): StoredUser {
  const user: StoredUser = {
    id: `u_${crypto.randomUUID().slice(0, 8)}`,
    profileComplete: false,
    bookingsSetup: false,
    theme: { color: "purple", font: "inter" },
    ...fields,
  };
  db.users.set(user.id, user);
  return user;
}

export function toPublicUser(user: StoredUser): User {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...publicFields } = user;
  return publicFields;
}

// Demo helpers (used by POST /api/demo)

export function resetCallData() {
  db.requests = seedRequests();
  db.bookings = seedBookings(DEFAULT_NEXT_CALL_IN_MINUTES);
}

/** Moves the next call so it starts `minutes` from now; negative means it already started. */
export function moveNextCall(minutes: number) {
  const next = db.bookings.find((booking) => booking.id === "bk_kabir");
  if (!next) return;
  next.status = "upcoming";
  next.startAt = minutesFromNow(minutes);
  next.endAt = minutesFromNow(minutes + next.durationMin);
}
