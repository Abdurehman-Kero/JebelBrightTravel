import { z } from 'zod';

/** JB-YY-NNNNNN: the year and six random digits, easy to read out on the phone. */
export const bookingReferencePattern = /^JB-\d{2}-\d{6}$/;

export const isBookingReference = (value: string): boolean => bookingReferencePattern.test(value);

/** Random whole number from 0 up to (not including) `max`, from the platform's secure generator. */
function secureRandomInt(max: number): number {
  const limit = Math.floor(0x1_0000_0000 / max) * max; // rejection sampling: no modulo bias
  const buffer = new Uint32Array(1);
  do globalThis.crypto.getRandomValues(buffer);
  while ((buffer[0] as number) >= limit);
  return (buffer[0] as number) % max;
}

/**
 * A new reference such as "JB-26-483920". The customer follows a booking with this reference and a phone number, so the
 * digits come from a secure generator. Uniqueness is guaranteed by the database: insert, and try again on a clash.
 */
export function createBookingReference(now: Date = new Date(), randomInt: (max: number) => number = secureRandomInt): string {
  const year = String(now.getUTCFullYear() % 100).padStart(2, '0');
  const digits = String(randomInt(1_000_000)).padStart(6, '0');
  return `JB-${year}-${digits}`;
}

/** What a customer typed ("jb 26 483920", "JB-26-483920.") as a reference, or null when it is not one. */
export function normalizeBookingReference(input: string): string | null {
  const match = /^\s*jb[\s\-_.]*(\d{2})[\s\-_.]*(\d{6})[\s.]*$/i.exec(input);
  return match ? `JB-${match[1]}-${match[2]}` : null;
}

export const bookingReferenceSchema = z.string().transform((value, context) => {
  const reference = normalizeBookingReference(value);
  if (reference === null) {
    context.addIssue({ code: 'custom', message: 'Enter a reference like JB-26-483920' });
    return z.NEVER;
  }
  return reference;
});
