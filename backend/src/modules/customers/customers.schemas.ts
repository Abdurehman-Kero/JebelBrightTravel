import { languages } from '@jebel/shared';
import { z } from 'zod';

/** The customers list: an optional search (name, phone or email) and the page (25 to a page). */
export const customersQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
});

/** What staff may correct on a customer. The phone number is the customer's identity (the tracking page asks for it): it is not edited here. */
export const customerUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.union([z.literal(''), z.email().max(160)]).transform((value) => (value === '' ? null : value)),
    language: z.enum(languages),
    city: z.string().trim().max(80).transform((value) => (value === '' ? null : value)).nullable(),
    notes: z.string().trim().max(4000).transform((value) => (value === '' ? null : value)).nullable(),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to change' });

export const customerIdSchema = z.uuid();
