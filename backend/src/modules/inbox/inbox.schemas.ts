import { z } from 'zod';

/** Need contacting (new requests nobody has reached yet), Hajj pre-registrations, requests already contacted, messages, and the requests whose price was sent. */
export const inboxTabs = ['price', 'hajj', 'followup', 'messages', 'sent'] as const;
export const inboxQuerySchema = z.object({ tab: z.enum(inboxTabs).default('price') });

/** The price staff sent the customer (by phone or message), in birr with at most two decimals. */
export const priceSentSchema = z.object({
  amountBirr: z.number().positive().max(100_000_000).refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, 'At most two decimals'),
});

export const lostSchema = z.object({ reason: z.enum(['price_too_high', 'chose_other_agency', 'changed_plans', 'no_answer', 'other']) });
export const inboxIdSchema = z.uuid();
