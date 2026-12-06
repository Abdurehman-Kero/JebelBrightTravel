import type { BookingStage } from '@jebel/shared';
import type { Prisma } from '../../generated/prisma/client.js';
import type { BookingView } from './bookings.schemas.js';
import { phoneSearchDigits } from '../../common/phone-search.js';

/** Stages where the booking still has work in it (not lost, cancelled or completed). */
export const openStages: BookingStage[] = ['new_request', 'price_sent', 'pending_payment', 'confirmed', 'in_progress', 'ready_to_travel', 'traveling'];
/** Stages of a real booking (the customer said yes) that is not finished. */
export const bookedStages: BookingStage[] = ['pending_payment', 'confirmed', 'in_progress', 'ready_to_travel'];

const DAY = 86_400_000;
export const startOfDay = (now: Date) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
export const endOfDay = (now: Date) => new Date(startOfDay(now).getTime() + DAY - 1);
/** The trip is this many days away or fewer for a booking to count as "departing soon". */
export const DEPARTING_DAYS = 14;

/** The database filter of each saved view (the same filters give the counts on the tabs and the Today numbers). */
export function viewWhere(view: BookingView, userId: string, now: Date = new Date()): Prisma.BookingWhereInput {
  switch (view) {
    case 'all':
      return {};
    case 'mine':
      return { assigneeId: userId, stage: { in: openStages } };
    case 'price':
      return { stage: 'new_request' };
    case 'payment':
      return { stage: { in: bookedStages }, paymentStatus: { in: ['unpaid', 'partly_paid'] } };
    case 'docs':
      return { stage: { in: ['confirmed', 'in_progress'] }, travelers: { some: { documentsState: { not: 'verified' } } } };
    case 'departing':
      return { stage: { in: bookedStages }, departure: { departureDate: { gte: startOfDay(now), lte: new Date(startOfDay(now).getTime() + DEPARTING_DAYS * DAY) } } };
    case 'expiring':
      // A price that ends today, or that already ended and nobody answered.
      return { stage: 'price_sent', quotes: { some: { status: 'sent', validUntil: { lte: endOfDay(now) } } } };
    case 'visa':
      return { stage: 'in_progress', travelers: { some: { visaState: { in: ['preparing', 'submitted'] } } } };
  }
}

/** The search box: reference, customer name or phone (typed as 0922 200 001 or +251 922 200 001), a traveler's name, or what was asked for. */
export function searchWhere(q: string): Prisma.BookingWhereInput | null {
  const text = q.trim();
  if (!text) return null;
  const phone = phoneSearchDigits(text);
  const or: Prisma.BookingWhereInput[] = [
    { reference: { contains: text, mode: 'insensitive' } },
    { customer: { name: { contains: text, mode: 'insensitive' } } },
    { travelers: { some: { traveler: { fullName: { contains: text, mode: 'insensitive' } } } } },
    // A JSON text filter is case-sensitive, so the usual spellings of what was typed are tried.
    ...[...new Set([text, text.toLowerCase(), text.toUpperCase(), text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()])].map((variant): Prisma.BookingWhereInput => ({ details: { path: ['summary'], string_contains: variant } })),
  ];
  for (const piece of phone) or.push({ customer: { phone: { contains: piece } } });
  return { OR: or };
}
