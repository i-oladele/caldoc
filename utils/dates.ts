/**
 * Calendar-date helpers. Dates travel through the app as 'YYYY-MM-DD' strings and are handled
 * as UTC midnights, so day counts never shift with the device's time zone or daylight saving.
 */

export const DAY_MS = 86_400_000;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Parses 'YYYY-MM-DD' to a UTC-midnight timestamp, or null if it is not a real calendar date. */
export function parseIsoDate(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const time = Date.UTC(year, month - 1, day);
  const date = new Date(time);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return time;
}

/** The calendar day of a Date on this device as 'YYYY-MM-DD' (local day, not the UTC one); today by default. */
export function localIsoDate(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Formats a UTC-midnight timestamp as e.g. 'October 8, 2026'. */
export function formatLongDate(time: number): string {
  const date = new Date(time);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}
