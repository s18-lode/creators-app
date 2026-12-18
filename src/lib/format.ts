import { TIMEZONE } from "./constants";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 1500 → "₹1,500" */
export const formatINR = (amount: number) => inr.format(amount);

/** 100000 → "1,00,000" (Indian grouping) */
export const formatNumber = (value: number) => new Intl.NumberFormat("en-IN").format(value);

/** "4:00 PM" */
export function formatTime(date: string | Date, timeZone = TIMEZONE) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  })
    .format(new Date(date))
    .replace(/\u202f/g, " "); // newer ICU puts a narrow space before AM/PM
}

/** "4:00 – 4:30 PM"; the first AM/PM is dropped when both ends share it, as in the designs. */
export function formatTimeRange(start: string, end: string, timeZone = TIMEZONE) {
  const from = formatTime(start, timeZone);
  const to = formatTime(end, timeZone);
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)} – ${to}` : `${from} – ${to}`;
}

/** "Thu, Oct 8" */
export function formatDay(date: string | Date, timeZone = TIMEZONE) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone,
  }).format(new Date(date));
}

export function isSameDay(a: Date, b: Date, timeZone = TIMEZONE) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone }); // YYYY-MM-DD
  return day.format(a) === day.format(b);
}

/** "Today" or "Thu, Oct 8" */
export function formatRelativeDay(date: string | Date, now: Date, timeZone = TIMEZONE) {
  return isSameDay(new Date(date), now, timeZone) ? "Today" : formatDay(date, timeZone);
}

/** Parts for the date tile in the Upcoming list. */
export function dateTile(date: string, now: Date, timeZone = TIMEZONE) {
  const value = new Date(date);
  const today = isSameDay(value, now, timeZone);
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(value);
  const day = new Intl.DateTimeFormat("en-US", { day: "numeric", timeZone }).format(value);
  return { label: today ? "TODAY" : weekday.toUpperCase(), day, today };
}

/** 135 → "2h 15m", 8 → "8 min" */
export function formatDuration(minutes: number) {
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

/** "13:30" → "1:30 PM" */
export function formatClock(hhmm: string) {
  const [hours = 0, minutes = 0] = hhmm.split(":").map(Number);
  const period = hours >= 12 && hours < 24 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
}

/** "15:00"–"18:00" → "3:00 – 6:00 PM", "10:00"–"13:00" → "10:00 AM – 1:00 PM" */
export function formatClockRange(start: string, end: string) {
  const from = formatClock(start);
  const to = formatClock(end);
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)} – ${to}` : `${from} – ${to}`;
}
