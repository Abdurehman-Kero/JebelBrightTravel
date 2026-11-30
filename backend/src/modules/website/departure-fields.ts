import type { DepartureStatus } from '@jebel/shared';

/** A calendar day (a `@db.Date` column) as `2027-01-12`, and back. */
export const isoDay = (date: Date): string => date.toISOString().slice(0, 10);
export const fromIsoDay = (day: string): Date => new Date(`${day}T00:00:00Z`);

/** How many days a departure lasts: from the day it leaves to the day it returns (14 for 12 January to 26 January). Null without a return date. */
export const lengthInDays = (departure: Date, back: Date | null): number | null => (back ? Math.round((back.getTime() - departure.getTime()) / 86_400_000) : null);

/** The seats people can still ask for: what is not taken and not held for a quote. */
export const seatsLeftOf = (row: { capacity: number; seatsHeld: number; seatsSold: number }): number => Math.max(0, row.capacity - row.seatsHeld - row.seatsSold);

/** The status that goes with a departure: closed when it is not shown, otherwise from the seats left (the website says "Full" or "Only 3 seats left"). */
export const statusFor = (shown: boolean, seatsLeft: number): DepartureStatus => (!shown ? 'closed' : seatsLeft <= 0 ? 'full' : seatsLeft < 5 ? 'few_seats' : 'open');
