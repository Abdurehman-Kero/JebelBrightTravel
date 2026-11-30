/** What a staff member needs to know about a traveler's passport: is there one, is it still good, does it end soon. */
export type PassportStatus = 'missing' | 'expired' | 'expiring' | 'ok';

/** Months of validity most destinations want left on arrival: a passport that ends within this time is flagged. */
export const PASSPORT_WARNING_MONTHS = 6;

const startOfDayUtc = (date: Date) => Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

/**
 * `missing` (no number or no expiry date written down), `expired`, `expiring` (ends within six months, so Umrah, Hajj and many visas
 * can be refused) or `ok`. The expiry is a calendar day (a `@db.Date` column), compared with today's date in UTC.
 */
export function passportStatus(traveler: { passportNumber: string | null; passportExpiry: Date | null }, now: Date = new Date()): PassportStatus {
  if (!traveler.passportNumber?.trim() || !traveler.passportExpiry) return 'missing';
  const today = startOfDayUtc(now);
  const expiry = startOfDayUtc(traveler.passportExpiry);
  if (expiry < today) return 'expired';
  const limit = new Date(today);
  limit.setUTCMonth(limit.getUTCMonth() + PASSPORT_WARNING_MONTHS);
  return expiry < limit.getTime() ? 'expiring' : 'ok';
}
