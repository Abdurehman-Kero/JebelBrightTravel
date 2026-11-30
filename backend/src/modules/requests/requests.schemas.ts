import { languages, phoneSchema } from '@jebel/shared';
import { z } from 'zod';

/** The services of the website's request form (its own words) and the service each one is in the database. */
export const requestServices = { umrah: 'umrah', hajj: 'hajj', flights: 'flight', visas: 'visa', tours: 'tour', hotels: 'hotel', transport: 'transport' } as const;

/** How the customer would like us to reach them. */
export const preferredVias = ['call', 'whatsapp', 'telegram'] as const;

/** When the customer would like to be called. */
export const callTimes = ['any', 'morning', 'afternoon', 'evening'] as const;

/**
 * What the public request form sends ("Request details"). The phone is turned into the international format; the customer must have agreed to be
 * contacted; `website` is a field no person sees (a trap for programs that fill every box): when it has anything in it the request is
 * quietly dropped.
 */
export const requestSchema = z.object({
  service: z.enum(Object.keys(requestServices) as [keyof typeof requestServices, ...(keyof typeof requestServices)[]]),
  details: z.string().trim().min(1).max(2000),
  name: z.string().trim().min(1).max(120),
  phone: phoneSchema,
  email: z.union([z.literal(''), z.email().max(160)]).optional().transform((value) => (value ? value : null)),
  language: z.enum(languages).default('en'),
  callTime: z.enum(callTimes).default('any'),
  preferred: z.enum(preferredVias).default('call'),
  consent: z.literal(true),
  website: z.string().max(200).optional(),
});
