// Product rules shared by the UI and the mock API.

export const TIMEZONE = "Asia/Kolkata";

/** The join button unlocks this many minutes before a call. */
export const JOIN_WINDOW_MINUTES = 10;

/** Requests expire 48h after they arrive, or 2h before the call, whichever is first. */
export const REQUEST_TTL_HOURS = 48;
export const REQUEST_CUTOFF_HOURS = 2;

export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 30;

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_MIN_SIZE_PX = 300;
export const AVATAR_ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

export const DECLINE_MESSAGE_MAX = 300;
