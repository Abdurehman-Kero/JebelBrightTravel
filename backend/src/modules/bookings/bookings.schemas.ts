import { z } from 'zod';
import { contactVias, documentsStates, languages, lostReasons, passengerKinds, phoneSchema, roomTypes, serviceKeys, ticketStates, visaStates } from '@jebel/shared';

/** The saved views of the bookings list (the Staff Portal's tabs). */
export const bookingViews = ['all', 'mine', 'price', 'payment', 'docs', 'departing', 'expiring', 'visa'] as const;
export type BookingView = (typeof bookingViews)[number];

export const PAGE_SIZE = 25;

export const bookingsQuerySchema = z.object({
  view: z.enum(bookingViews).catch('all').default('all'),
  q: z.string().trim().max(80).default(''),
  service: z.enum(serviceKeys).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(1000).catch(1).default(1),
});

/** The Dashboard's "See all" list of what happened. */
export const activityQuerySchema = z.object({ page: z.coerce.number().int().min(1).max(1000).catch(1).default(1) });

export const referenceSchema = z.string().regex(/^JB-\d{2}-\d{6}$/, 'Not a booking reference');

/** A price sent to the customer: whole or two-decimal birr, valid for 1 to 3 days. A different price than the list needs a reason (kept in the history). */
export const priceSchema = z.object({
  amountBirr: z.number().positive().max(100_000_000).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, 'At most two decimals'),
  validDays: z.number().int().min(1).max(3).default(2),
  reason: z.string().trim().max(500).optional(),
});

/** The customer said yes to the price: the deposit amount may be agreed here (otherwise the whole price is due in the end). */
export const acceptSchema = z.object({
  depositBirr: z.number().positive().max(100_000_000).optional(),
});

/** Staff reached the customer (how), or take the tick back (`done: false`). */
export const contactSchema = z.object({ via: z.enum(contactVias).default('call'), done: z.boolean().default(true) });

export const lostSchema = z.object({ reason: z.enum(lostReasons) });

export const entrySchema = z.object({ kind: z.enum(['note', 'call']), text: z.string().trim().min(1).max(2000) });

/** A booking made by staff: a walk-in or a phone call, with the people who travel (names as in the passport). */
export const newBookingSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: phoneSchema,
  service: z.enum(serviceKeys),
  summary: z.string().trim().min(1).max(2000),
  source: z.enum(['phone', 'office', 'whatsapp', 'telegram', 'referral']).default('office'),
  language: z.enum(languages).default('en'),
  travelers: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
});

export const travelerUpdateSchema = z
  .object({
    documentsState: z.enum(documentsStates).optional(),
    visaState: z.enum(visaStates).optional(),
    ticketState: z.enum(ticketStates).optional(),
    roomType: z.enum(roomTypes).nullable().optional(),
    kind: z.enum(passengerKinds).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Nothing to change');

/** The departure the booking is for (null takes it away). */
export const departureSchema = z.object({ departureId: z.uuid().nullable() });

export const idSchema = z.uuid();
